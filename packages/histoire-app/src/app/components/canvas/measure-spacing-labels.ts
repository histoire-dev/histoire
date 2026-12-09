import type { HistoireElementCorners, HistoireElementSpacing } from '@histoire/shared'
import type { BoxModelLayers, MeasureBox } from './measure-box-model.js'
import type { LabelRequest, MeasureLabel, SpacingKind } from './measure-labels.js'
import { formatDistance, labelSize, OFFSET, slides, SPACING } from './measure-labels.js'

/** Raw frame-pixel box model values to print. */
export interface SpacingValues {
  /** Margin per side. */
  margin: HistoireElementSpacing
  /** Border width per side. */
  border: HistoireElementSpacing
  /** Padding per side. */
  padding: HistoireElementSpacing
  /** Corner radii. */
  radius: HistoireElementCorners
}

/** Label request tagged with the box model part it describes. */
export type SpacingLabelRequest = LabelRequest & Omit<MeasureLabel, 'x' | 'y'> & { kind: SpacingKind }

type Side = 'top' | 'right' | 'bottom' | 'left'
const SIDES: readonly Side[] = ['top', 'right', 'bottom', 'left']
// Steps tried past the band edge when the label doesn't fit inside the band.
const STEPS = 2

/** Band of one side between an outer and inner box. */
function band(outer: MeasureBox, inner: MeasureBox, side: Side): MeasureBox {
  const outerRight = outer.left + outer.width
  const outerBottom = outer.top + outer.height
  const innerRight = inner.left + inner.width
  const innerBottom = inner.top + inner.height
  switch (side) {
    case 'top': return { left: outer.left, top: outer.top, width: outer.width, height: inner.top - outer.top }
    case 'bottom': return { left: outer.left, top: innerBottom, width: outer.width, height: outerBottom - innerBottom }
    case 'left': return { left: outer.left, top: outer.top, width: inner.left - outer.left, height: outer.height }
    default: return { left: innerRight, top: outer.top, width: outerRight - innerRight, height: outer.height }
  }
}

/**
 * Candidate top-left corners for a label on one side band: centred in the band when it fits,
 * otherwise stacked past the band edge. Margin and border labels prefer outward, so a thin border's chip hangs next to its line; padding labels prefer inward. The opposite direction is the fallback.
 */
function bandCandidates(rect: MeasureBox, side: Side, outward: boolean, width: number, height: number) {
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  const candidates = []
  if (rect.width >= width && rect.height >= height) candidates.push({ x: centerX - width / 2, y: centerY - height / 2 })
  const vertical = side === 'top' || side === 'bottom'
  const extent = vertical ? height : width
  // Preferred direction first, then the opposite one when that side is crowded.
  for (const away of [outward, !outward]) {
    // Whether stepping away from the band increases coordinates.
    const grows = (side === 'bottom' || side === 'right') === away
    // Edge of the band the label hangs off.
    const edge = vertical ? (grows ? rect.top + rect.height : rect.top) : (grows ? rect.left + rect.width : rect.left)
    for (let step = 0; step < STEPS; step++) {
      const offset = OFFSET + step * (extent + SPACING)
      const start = grows ? edge + offset : edge - offset - extent
      // Slide along the edge so a guide line or neighbour doesn't push the chip to the other side of the band.
      for (const slide of slides((vertical ? width : height) + SPACING)) {
        candidates.push(vertical ? { x: centerX - width / 2 + slide, y: start } : { x: start, y: centerY - height / 2 + slide })
      }
    }
  }
  return candidates
}

/** Per-side value labels for one box model part. */
function sideRequests(kind: SpacingKind, outer: MeasureBox, inner: MeasureBox, values: HistoireElementSpacing, outward: boolean): SpacingLabelRequest[] {
  return SIDES.filter(side => values[side] > 0).map((side) => {
    const text = formatDistance(values[side])
    const size = labelSize(text)
    return { id: `${kind}-${side}`, kind, text, ...size, candidates: bandCandidates(band(outer, inner, side), side, outward, size.width, size.height) }
  })
}

/** Corner label requests: one `r N` when all corners match, otherwise one per rounded corner. */
function radiusRequests(box: MeasureBox, radius: HistoireElementCorners): SpacingLabelRequest[] {
  const corners = [['topLeft', 0, 0], ['topRight', 1, 0], ['bottomRight', 1, 1], ['bottomLeft', 0, 1]] as const
  const rounded = corners.filter(([name]) => radius[name] > 0)
  const equal = rounded.length === 4 && rounded.every(([name]) => radius[name] === radius.topLeft)
  return (equal ? rounded.slice(0, 1) : rounded).map(([name, right, bottom]) => {
    const text = `r ${formatDistance(radius[name])}`
    const size = labelSize(text)
    // Start in the corner, then step inward along both edges to dodge side labels.
    const candidates = [0, 1, 2].flatMap((step) => {
      const dx = OFFSET + step * (size.width + SPACING)
      const dy = OFFSET + step * (size.height + SPACING)
      const x = right ? box.left + box.width - size.width - dx : box.left + dx
      const y = bottom ? box.top + box.height - size.height - dy : box.top + dy
      return [{ x, y: bottom ? box.top + box.height - size.height - OFFSET : box.top + OFFSET }, { x: right ? box.left + box.width - size.width - OFFSET : box.left + OFFSET, y }, { x, y }]
    })
    return { id: `radius-${name}`, kind: 'radius' as const, text, ...size, candidates }
  })
}

/** Value labels for margin, padding, border and radius, in placement priority order. */
export function spacingLabelRequests(layers: BoxModelLayers, values: SpacingValues): SpacingLabelRequest[] {
  return [
    ...sideRequests('margin', layers.margin, layers.border, values.margin, true),
    ...sideRequests('padding', layers.padding, layers.content, values.padding, false),
    ...sideRequests('border', layers.border, layers.padding, values.border, true),
    ...radiusRequests(layers.border, values.radius),
  ]
}
