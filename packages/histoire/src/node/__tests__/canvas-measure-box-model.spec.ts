import { describe, expect, it } from 'vitest'
import { boxModelLayers, cornerRadius } from '../../../../histoire-app/src/app/components/canvas/measure-box-model.js'

const spacing = (top: number, right = top, bottom = top, left = right) => ({ top, right, bottom, left })
const box = { left: 100, top: 50, width: 80, height: 40 }

describe('measure box model layers', () => {
  it('nests margin, border, padding and content boxes, scaling frame pixels to client pixels', () => {
    const layers = boxModelLayers(box, spacing(10, 20), spacing(2), spacing(4, 8), { x: 2, y: 1 })
    expect(layers.margin).toEqual({ left: 60, top: 40, width: 160, height: 60 })
    expect(layers.border).toEqual(box)
    // Border is inside the measured box: 4px horizontally (2 * 2), 2px vertically.
    expect(layers.padding).toEqual({ left: 104, top: 52, width: 72, height: 36 })
    // Padding adds 16px horizontally (8 * 2) and 4px vertically.
    expect(layers.content).toEqual({ left: 120, top: 56, width: 40, height: 28 })
  })

  it('ignores negative margins and never produces negative content sizes', () => {
    const layers = boxModelLayers(box, spacing(-5), spacing(0), spacing(30), { x: 1, y: 1 })
    expect(layers.margin).toEqual(box)
    expect(layers.content.height).toBe(0)
  })

  it('formats corner radii in client pixels', () => {
    expect(cornerRadius({ topLeft: 8, topRight: 4, bottomRight: 0, bottomLeft: 2 }, { x: 2, y: 2 })).toBe('16px 8px 0px 4px')
  })
})
