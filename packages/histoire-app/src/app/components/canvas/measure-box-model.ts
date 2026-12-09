import type { HistoireElementCorners, HistoireElementSpacing } from '@histoire/shared'

/** Client-space rectangle. */
export interface MeasureBox {
  /** Left coordinate. */
  left: number
  /** Top coordinate. */
  top: number
  /** Box width. */
  width: number
  /** Box height. */
  height: number
}

/** Frame-to-client scale per axis. */
export interface MeasureScale {
  /** Horizontal scale. */
  x: number
  /** Vertical scale. */
  y: number
}

/** Nested boxes of one element, outermost first, in client pixels. */
export interface BoxModelLayers {
  /** Border box grown by the margin. */
  margin: MeasureBox
  /** Measured border box. */
  border: MeasureBox
  /** Area inside the border, where padding starts. */
  padding: MeasureBox
  /** Content area inside the padding. */
  content: MeasureBox
}

/** Spacing in client pixels, negatives clamped since they can't be drawn as rings. */
function scaled(spacing: HistoireElementSpacing, scale: MeasureScale): HistoireElementSpacing {
  return {
    top: Math.max(0, spacing.top) * scale.y,
    right: Math.max(0, spacing.right) * scale.x,
    bottom: Math.max(0, spacing.bottom) * scale.y,
    left: Math.max(0, spacing.left) * scale.x,
  }
}

/** Grow (`sign` 1) or shrink (`sign` -1) a box by per-side amounts, never below zero size. */
function resize(box: MeasureBox, by: HistoireElementSpacing, sign: 1 | -1): MeasureBox {
  return {
    left: box.left - sign * by.left,
    top: box.top - sign * by.top,
    width: Math.max(0, box.width + sign * (by.left + by.right)),
    height: Math.max(0, box.height + sign * (by.top + by.bottom)),
  }
}

/** Margin, border, padding and content boxes of the measured element. `box` is its border box. */
export function boxModelLayers(box: MeasureBox, margin: HistoireElementSpacing, border: HistoireElementSpacing, padding: HistoireElementSpacing, scale: MeasureScale): BoxModelLayers {
  const paddingBox = resize(box, scaled(border, scale), -1)
  return {
    margin: resize(box, scaled(margin, scale), 1),
    border: box,
    padding: paddingBox,
    content: resize(paddingBox, scaled(padding, scale), -1),
  }
}

/** CSS `border-radius` for client-pixel rendering. */
export function cornerRadius(radius: HistoireElementCorners, scale: MeasureScale): string {
  return [radius.topLeft, radius.topRight, radius.bottomRight, radius.bottomLeft].map(value => `${Math.max(0, value) * scale.x}px`).join(' ')
}
