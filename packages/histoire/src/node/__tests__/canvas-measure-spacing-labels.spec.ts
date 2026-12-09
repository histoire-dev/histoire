import { describe, expect, it } from 'vitest'
import { boxModelLayers } from '../../../../histoire-app/src/app/components/canvas/measure-box-model.js'
import { measureLabels, placeLabels } from '../../../../histoire-app/src/app/components/canvas/measure-labels.js'
import { spacingLabelRequests } from '../../../../histoire-app/src/app/components/canvas/measure-spacing-labels.js'

const spacing = (top: number, right = top, bottom = top, left = right) => ({ top, right, bottom, left })
const none = spacing(0)
const noRadius = { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 }
const box = { left: 200, top: 200, width: 200, height: 100 }
const scale = { x: 1, y: 1 }

/** Placed label texts per kind. */
function texts(margin = none, border = none, padding = none, radius = noRadius) {
  const layers = boxModelLayers(box, margin, border, padding, scale)
  const placed = placeLabels(spacingLabelRequests(layers, { margin, border, padding, radius }))
  return placed.map(label => `${label.kind}:${label.text}`)
}

describe('measure spacing labels', () => {
  it('labels only non-zero sides, one per side', () => {
    expect(texts(spacing(12, 0), spacing(0), spacing(0, 16))).toEqual(['margin:12', 'margin:12', 'padding:16', 'padding:16'])
  })

  it('labels border widths and rounds fractions to one decimal', () => {
    expect(texts(none, spacing(1.25))).toHaveLength(4)
    expect(texts(none, spacing(1.25))[0]).toBe('border:1.3')
  })

  it('merges equal corner radii into one label and splits different ones', () => {
    expect(texts(none, none, none, { topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 })).toEqual(['radius:r 8'])
    expect(texts(none, none, none, { topLeft: 8, topRight: 0, bottomRight: 4, bottomLeft: 0 })).toEqual(['radius:r 8', 'radius:r 4'])
  })

  it('emits nothing for a plain box', () => {
    expect(texts()).toEqual([])
  })

  it('places crowded sides without overlap, keeping earlier labels', () => {
    const layers = boxModelLayers(box, spacing(2), spacing(1), spacing(2), scale)
    const requests = spacingLabelRequests(layers, { margin: spacing(2), border: spacing(1), padding: spacing(2), radius: noRadius })
    const placed = placeLabels(requests)
    for (const [index, a] of placed.entries()) {
      for (const b of placed.slice(index + 1)) {
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).toBe(false)
      }
    }
  })

  it('never displaces size or distance labels', () => {
    const sizeBox = [{ id: 'main', box, rect: { width: 200, height: 100 }, locked: true }]
    const layers = boxModelLayers(box, spacing(30), none, none, scale)
    const labels = measureLabels(sizeBox, [], spacingLabelRequests(layers, { margin: spacing(30), border: none, padding: none, radius: noRadius }))
    expect(labels[0].id).toBe('size-main')
    expect(labels.filter(label => label.kind === 'margin')).not.toHaveLength(0)
  })
})

describe('thin border labels', () => {
  it('hang outside the box edge instead of floating inside the padding', () => {
    const layers = boxModelLayers(box, none, spacing(1), spacing(7), scale)
    const border = spacingLabelRequests(layers, { margin: none, border: spacing(1), padding: spacing(7), radius: noRadius }).filter(label => label.kind === 'border')
    const top = placeLabels(border).find(label => label.id === 'border-top')!
    expect(top.y + top.height).toBeLessThanOrEqual(box.top)
    // Left and right keep a spot too, not dropped behind padding labels.
    expect(placeLabels(border).map(label => label.id).sort()).toEqual(['border-bottom', 'border-left', 'border-right', 'border-top'])
  })

  it('slide along the edge to dodge a guide line instead of moving inside', () => {
    const layers = boxModelLayers(box, none, spacing(1), spacing(7), scale)
    // Parent guide rising from the middle of the top edge, where a centred chip would sit.
    const guide = { id: 'parent-top', x1: 300, y1: 100, x2: 300, y2: 200 }
    const requests = spacingLabelRequests(layers, { margin: none, border: spacing(1), padding: spacing(7), radius: noRadius })
    const top = placeLabels(requests, { lines: [guide] }).find(label => label.id === 'border-top')!
    expect(top.y + top.height).toBeLessThanOrEqual(box.top)
    expect(top.x + top.width < 300 || top.x > 300).toBe(true)
  })

  it('lets the size label drift sideways so a thin border chip stays next to its edge', () => {
    const sizeBox = [{ id: 'main', box, rect: { width: 200, height: 100 }, locked: false }]
    const layers = boxModelLayers(box, none, spacing(1), spacing(7), scale)
    // Bounds start just above the box, so the size label has to go below it.
    const labels = measureLabels(sizeBox, [], spacingLabelRequests(layers, { margin: none, border: spacing(1), padding: spacing(7), radius: noRadius }), { left: 0, top: 190, right: 1000, bottom: 1000 })
    const bottomBorder = labels.find(label => label.id === 'border-bottom')!
    const size = labels.find(label => label.id === 'size-main')!
    // Chip hangs right under the edge, not stacked below the size label.
    expect(bottomBorder.y).toBeLessThan(box.top + box.height + 10)
    expect(size.y).toBeGreaterThanOrEqual(box.top + box.height)
    // Size label drifted off the middle, which the chip keeps.
    expect(Math.abs(size.x - bottomBorder.x)).toBeGreaterThan(40)
  })
})
