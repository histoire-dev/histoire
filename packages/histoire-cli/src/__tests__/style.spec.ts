/* eslint-disable no-control-regex -- asserts on escape sequences */
import { describe, expect, it } from 'vitest'
import { renderPanel } from '../terminal/panel.js'
import { createProgressState } from '../terminal/progress/state.js'
import { createStyle, detectColorLevel } from '../terminal/style.js'
import { renderViewFrame } from '../terminal/views/frame.js'
import { displayWidth } from '../terminal/width.js'

describe('color decision', () => {
  it('disables color for NO_COLOR, FORCE_COLOR=0, dumb terminals and non-TTY output', () => {
    expect(detectColorLevel({ NO_COLOR: '1', COLORTERM: 'truecolor' }, true)).toBe(0)
    expect(detectColorLevel({ FORCE_COLOR: '0' }, true)).toBe(0)
    expect(detectColorLevel({ TERM: 'dumb' }, true)).toBe(0)
    expect(detectColorLevel({ COLORTERM: 'truecolor' }, false)).toBe(0)
  })

  it('picks the richest level the terminal advertises', () => {
    expect(detectColorLevel({ COLORTERM: 'truecolor' }, true)).toBe(3)
    expect(detectColorLevel({ TERM: 'xterm-256color' }, true)).toBe(2)
    expect(detectColorLevel({ TERM: 'xterm' }, true)).toBe(1)
    expect(detectColorLevel({ FORCE_COLOR: '2' }, false)).toBe(2)
  })

  it('leaves hue-only helpers plain without color', () => {
    const style = createStyle(0)
    expect(style.error('x')).toBe('x')
    expect(style.accent('x')).toBe('x')
    expect(style.hints('y copy · Esc back')).not.toMatch(/\u001B\[3|\u001B\[4/)
  })
})

const hints = [{ key: 'o', label: 'open' }, { key: 'r', label: 'restart' }, { key: '?', label: 'help' }, { key: 'q', label: 'quit' }]

describe('colored panel and frame', () => {
  it('keeps every line inside the width and closes styling at every level', () => {
    const snapshot = createProgressState().snapshot()
    for (const level of [0, 1, 2, 3] as const) {
      for (const columns of [100, 40, 12]) {
        const panel = renderPanel({ version: '1.0.0', columns, snapshot, url: 'http://localhost:6006/', segments: ['3 stories'], hints, style: createStyle(level) })
        const frame = renderViewFrame({ title: 'Logs', body: ['row'], footer: 'Up/Down scroll · y copy · Esc back', columns, rows: 5, style: createStyle(level) })
        for (const line of [...panel, ...frame]) {
          expect(displayWidth(line)).toBeLessThanOrEqual(columns)
          // An unbalanced attribute would tint the next row.
          if (line.includes('\u001B[')) expect(line.endsWith('\u001B[0m')).toBe(true)
        }
      }
    }
  })
})
