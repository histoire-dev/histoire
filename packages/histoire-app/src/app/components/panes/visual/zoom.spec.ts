import { describe, expect, it } from 'vitest'
import { fitVisualZoom } from './zoom.js'

describe('fitVisualZoom', () => {
  it('enlarges small images to fill pane', () => {
    expect(fitVisualZoom({ width: 2048, height: 1600 }, [{ width: 1024, height: 640 }])).toBe(2)
  })

  it('shrinks to tightest axis across all compared images', () => {
    expect(fitVisualZoom({ width: 512, height: 1000 }, [{ width: 1024, height: 640 }, { width: 800, height: 900 }])).toBe(0.5)
  })

  it('returns undefined without measurable pane or images', () => {
    expect(fitVisualZoom({ width: 0, height: 600 }, [{ width: 1024, height: 640 }])).toBeUndefined()
    expect(fitVisualZoom({ width: 800, height: 600 }, [])).toBeUndefined()
  })
})
