import type { MeasureSegment } from './measure-geometry.js'
import { isVerticalSegment } from './measure-geometry.js'

/** Client-space point. */
interface LabelPoint {
  /** Left coordinate. */
  x: number
  /** Top coordinate. */
  y: number
}

/** Label waiting for a spot, with candidate top-left corners in preference order. */
export interface LabelRequest {
  /** Stable render key. */
  id: string
  /** Estimated label width. */
  width: number
  /** Estimated label height. */
  height: number
  /** Allowed top-left corners, best first. */
  candidates: readonly LabelPoint[]
  /** Guide segment this label describes; its own line never counts as an obstacle. */
  owner?: string
}

/** Client-space area labels should stay inside. */
export interface LabelBounds {
  /** Left edge. */
  left: number
  /** Top edge. */
  top: number
  /** Right edge. */
  right: number
  /** Bottom edge. */
  bottom: number
}

/** Context shaping soft placement preferences. */
interface PlacementContext {
  /** Guide lines labels avoid crossing, unless they own the line. */
  lines?: readonly (Pick<MeasureSegment, 'id' | 'x1' | 'y1' | 'x2' | 'y2'>)[]
  /** Area labels prefer to stay inside. */
  bounds?: LabelBounds
}

/** Box model part a spacing label describes. */
export type SpacingKind = 'margin' | 'border' | 'padding' | 'radius'

/** Measure label text and highlight, placed at its chosen top-left corner. */
export interface MeasureLabel extends LabelPoint {
  /** Render key. */
  id: string
  /** Label text. */
  text: string
  /** Belongs to a run of equal gaps. */
  equal?: boolean
  /** Size label of the locked element, drawn with a lock icon. */
  locked?: boolean
  /** Box model part, for spacing labels. */
  kind?: SpacingKind
}

// Distance between a label and its guide, and the minimum room kept between two labels.
// Exported so spacing labels keep the same distances.
export const OFFSET = 5
export const SPACING = 2
// Monospace 10px labels with 3px/5px padding; estimates avoid a layout pass before placement.
const CHAR_WIDTH = 6.2
const LABEL_HEIGHT = 18
// 12px lock icon plus its 3px gap.
const LOCK_ICON_WIDTH = 15
// Each guide tries its middle first, then slides this many label-steps along both ways.
const SLIDES = 3

/** Estimated size of a measure label for `text`. */
export function labelSize(text: string, extraWidth = 0): { width: number, height: number } {
  return { width: Math.ceil(text.length * CHAR_WIDTH) + 10 + extraWidth, height: LABEL_HEIGHT }
}

/** Sub-pixel distances keep one decimal; whole pixels stay integers. */
export function formatDistance(value: number): string {
  return String(Math.round(value * 10) / 10)
}

/** Slide offsets along a guide: 0, +1, -1, +2, -2, ... steps. */
export function slides(step: number): number[] {
  const offsets = [0]
  for (let index = 1; index <= SLIDES; index++) offsets.push(index * step, -index * step)
  return offsets
}

/** Spots beside a vertical guide (right, then left) or above/below a horizontal one, sliding away from its middle. */
export function segmentLabelCandidates(segment: Pick<MeasureSegment, 'x1' | 'y1' | 'x2' | 'y2'>, width: number, height: number): LabelPoint[] {
  const middleX = (segment.x1 + segment.x2) / 2
  const middleY = (segment.y1 + segment.y2) / 2
  if (isVerticalSegment(segment)) {
    return slides(height + SPACING).flatMap(offset => [
      { x: middleX + OFFSET, y: middleY - height / 2 + offset },
      { x: middleX - OFFSET - width, y: middleY - height / 2 + offset },
    ])
  }
  return slides(width + SPACING).flatMap(offset => [
    { x: middleX - width / 2 + offset, y: middleY - OFFSET - height },
    { x: middleX - width / 2 + offset, y: middleY + OFFSET },
  ])
}

// Half a typical edge chip plus breathing room: how far a size label drifts from the middle to leave it free.
const DRIFT_CLEARANCE = 20

/**
 * Spots for a size label: above the box, below it, then aligned to its corners.
 * With `drift`, it first moves sideways off the middle of the edge, leaving that spot to edge value chips.
 */
export function boxLabelCandidates(box: { left: number, top: number, width: number, height: number }, width: number, height: number, drift = false): LabelPoint[] {
  const centerX = box.left + box.width / 2 - width / 2
  const above = box.top - OFFSET - height
  const below = box.top + box.height + OFFSET
  const right = box.left + box.width - width
  const shift = width / 2 + DRIFT_CLEARANCE
  const drifted = drift
    ? [{ x: centerX - shift, y: above }, { x: centerX + shift, y: above }, { x: centerX - shift, y: below }, { x: centerX + shift, y: below }]
        .filter(point => point.x >= box.left - width / 2 && point.x + width <= box.left + box.width + width / 2)
    : []
  return [
    ...drifted,
    { x: centerX, y: above },
    { x: centerX, y: below },
    { x: box.left, y: above },
    { x: right, y: above },
    { x: box.left, y: below },
    { x: right, y: below },
  ]
}

/** Whether two placed labels come closer than the minimum spacing. */
function collides(a: LabelRequest & LabelPoint, b: LabelRequest & LabelPoint): boolean {
  return a.x < b.x + b.width + SPACING && b.x < a.x + a.width + SPACING
    && a.y < b.y + b.height + SPACING && b.y < a.y + a.height + SPACING
}

/** Whether a label rectangle crosses a 1px guide line. */
function crossesLine(label: LabelRequest & LabelPoint, line: NonNullable<PlacementContext['lines']>[number]): boolean {
  return label.x <= Math.max(line.x1, line.x2) + 1 && Math.min(line.x1, line.x2) <= label.x + label.width
    && label.y <= Math.max(line.y1, line.y2) + 1 && Math.min(line.y1, line.y2) <= label.y + label.height
}

/** Whether a label rectangle sticks out of the bounds. */
function outside(label: LabelRequest & LabelPoint, bounds: LabelBounds): boolean {
  return label.x < bounds.left || label.y < bounds.top || label.x + label.width > bounds.right || label.y + label.height > bounds.bottom
}

/**
 * Greedy placement in request order. Labels never overlap: a label that collides everywhere is dropped.
 * Among free spots, the best tier wins: clear of other guide lines and inside bounds, then inside bounds, then any.
 * Within a tier, the earliest candidate wins.
 */
export function placeLabels<T extends LabelRequest>(requests: readonly T[], context: PlacementContext = {}): (T & LabelPoint)[] {
  const placed: (T & LabelPoint)[] = []
  for (const request of requests) {
    let best: (T & LabelPoint) | undefined
    let bestTier = Infinity
    for (const candidate of request.candidates) {
      const label = { ...request, ...candidate }
      if (placed.some(other => collides(label, other))) continue
      const tier = (context.bounds && outside(label, context.bounds) ? 2 : 0)
        + (context.lines?.some(line => line.id !== request.owner && crossesLine(label, line)) ? 1 : 0)
      if (tier < bestTier) {
        best = label
        bestTier = tier
      }
      if (tier === 0) break
    }
    if (best) placed.push(best)
  }
  return placed
}

/** Size labels first, then distance labels, each moved to a free spot or dropped so none overlap, avoiding foreign guide lines and bounds edges. */
export function measureLabels(
  boxes: readonly { id: string, box: { left: number, top: number, width: number, height: number }, rect: { width: number, height: number }, locked: boolean }[],
  segments: readonly MeasureSegment[],
  /** Lower-priority labels, such as box model values, placed after size and distance labels. */
  extra: readonly (LabelRequest & Omit<MeasureLabel, 'x' | 'y'>)[] = [],
  /** Area labels prefer to stay inside, such as the visible frame. */
  bounds?: LabelBounds,
): MeasureLabel[] {
  const requests: (LabelRequest & Omit<MeasureLabel, 'x' | 'y'>)[] = [
    ...boxes.map((item) => {
      const text = `${Math.round(item.rect.width)} × ${Math.round(item.rect.height)}`
      const size = labelSize(text, item.locked ? LOCK_ICON_WIDTH : 0)
      return { id: `size-${item.id}`, text, locked: item.locked, ...size, candidates: boxLabelCandidates(item.box, size.width, size.height, extra.length > 0) }
    }),
    ...segments.map((segment) => {
      const text = formatDistance(segment.value)
      const size = labelSize(text)
      return { id: segment.id, owner: segment.id, text, equal: segment.equal, ...size, candidates: segmentLabelCandidates(segment, size.width, size.height) }
    }),
    ...extra,
  ]
  return placeLabels(requests, { lines: segments, bounds }).map(({ id, text, equal, locked, kind, x, y }) => ({ id, text, equal, locked, kind, x, y }))
}
