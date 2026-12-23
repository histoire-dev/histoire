import { describe, expect, it, vi } from 'vitest'
import { registerCanvasShortcuts } from '../../../../histoire-app/src/app/components/canvas/toolbar/shortcuts.js'
import { createCanvasFrames } from '../../../../histoire-app/src/app/composables/canvas-settings.js'
import { createCanvasStore } from '../../../../histoire-app/src/app/stores/canvas.js'
import { createShortcutRegistry } from '../../../../histoire-app/src/app/util/shortcuts.js'
import { keyboard } from './utils/keyboard-event.js'

describe('workbench shortcut registry', () => {
  it.each(['single', 'grid', 'list', 'matrix'] as const)('selection shortcut respects %s zoom ownership', (arrangement) => {
    const registry = createShortcutRegistry()
    const canvas = createCanvasStore()
    const frames = createCanvasFrames(canvas)
    const rect = { x: 1000, y: 3000, width: 720, height: 640 }
    frames.registerFrame({ id: 'frame', storyId: 'story', variantId: 'variant', rect })
    canvas.setArrangement(arrangement)
    canvas.setGeometry({ width: 1200, height: 900 }, rect)
    canvas.setSingleGeometry({ width: 800, height: 600 }, rect)
    canvas.selectedFrame = 'frame'
    canvas.setZoom(0.5)
    const remove = registerCanvasShortcuts(registry, canvas, frames)
    try {
      expect(registry.handle(keyboard('@', { code: 'Digit2', shiftKey: true }), ['canvas'], false)).toBe(true)
      expect(canvas.zoom).toBe(arrangement === 'list' ? 'selection' : arrangement === 'single' ? 'fit' : canvas.effectiveZoom)
      expect(registry.handle(keyboard('!', { code: 'Digit1', shiftKey: true }), ['canvas'], false)).toBe(true)
      expect(canvas.zoom).toBe('fit')
      expect(registry.handle(keyboard(')', { code: 'Digit0', shiftKey: true }), ['canvas'], false)).toBe(true)
      expect(canvas.zoom).toBe(1)
    }
    finally { remove() }
  })

  it('advertises the theme shortcut Safari leaves free and still runs on Command', () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel' })
    try {
      const registry = createShortcutRegistry()
      const toggle = vi.fn()
      registry.bind('global.theme', toggle)
      // Safari reserves Command+Shift+D (Add to Reading List), so the hint must not offer it.
      expect(registry.hint('global.theme')).toBe('Ctrl ⇧ D')
      for (const modifier of ['ctrlKey', 'metaKey'] as const) {
        expect(registry.handle(keyboard('D', { shiftKey: true, [modifier]: true }), ['global'], false)).toBe(true)
      }
      expect(toggle).toHaveBeenCalledTimes(2)
    }
    finally { vi.unstubAllGlobals() }
  })

  it('rejects equivalent bindings in same scope and permits different scopes', () => {
    const registry = createShortcutRegistry()
    registry.register({ id: 'search', label: 'Search', keys: ['mod+k'], scope: 'global', handler: vi.fn() })
    expect(() => registry.register({ id: 'duplicate', label: 'Duplicate', keys: ['MOD+K'], scope: 'global', handler: vi.fn() })).toThrow('Duplicate shortcut binding')
    expect(() => registry.register({ id: 'control', label: 'Control', keys: ['ctrl+k'], scope: 'global', handler: vi.fn() })).toThrow('Duplicate shortcut binding')
    expect(() => registry.register({ id: 'canvas', label: 'Canvas', keys: ['mod+k'], scope: 'canvas', handler: vi.fn() })).not.toThrow()
  })

  it('matches platform modifiers, ignores extra modifiers and gates dev actions', () => {
    const registry = createShortcutRegistry()
    const search = vi.fn()
    const editor = vi.fn()
    registry.register({ id: 'search', label: 'Search', keys: ['mod+k'], scope: 'global', handler: search })
    registry.register({ id: 'editor', label: 'Editor', keys: ['mod+e'], scope: 'global', devOnly: true, handler: editor })
    expect(registry.handle(keyboard('k', { metaKey: true }), ['global'], false)).toBe(true)
    expect(registry.handle(keyboard('k', { ctrlKey: true }), ['global'], false)).toBe(true)
    expect(registry.handle(keyboard('k', { metaKey: true, shiftKey: true }), ['global'], false)).toBe(false)
    expect(registry.handle(keyboard('e', { metaKey: true }), ['global'], false)).toBe(false)
    expect(search).toHaveBeenCalledTimes(2)
    expect(editor).not.toHaveBeenCalled()
  })

  it('uses physical digit keys for Shift zoom shortcuts and releases registrations', () => {
    const registry = createShortcutRegistry()
    const fit = vi.fn()
    const remove = registry.register({ id: 'fit', label: 'Fit', keys: ['shift+1'], scope: 'canvas', handler: fit })
    expect(registry.handle(keyboard('!', { code: 'Digit1', shiftKey: true }), ['canvas'], true)).toBe(true)
    remove()
    expect(registry.handle(keyboard('!', { code: 'Digit1', shiftKey: true }), ['canvas'], true)).toBe(false)
    expect(fit).toHaveBeenCalledOnce()
  })

  it('keeps shortcut reference after unmount without retaining retired handlers', () => {
    const registry = createShortcutRegistry()
    const fit = vi.fn()
    const remove = registry.bind('canvas.fit', fit)
    remove()
    expect(registry.reference.get('canvas.fit')?.keys).toEqual(['shift+1'])
    expect(registry.entries.has('canvas.fit')).toBe(false)
    expect(registry.handle(keyboard('!', { code: 'Digit1', shiftKey: true }), ['canvas'], true)).toBe(false)
    const replacement = vi.fn()
    registry.bind('canvas.fit', replacement)
    expect(registry.handle(keyboard('!', { code: 'Digit1', shiftKey: true }), ['canvas'], true)).toBe(true)
    expect(fit).not.toHaveBeenCalled()
    expect(replacement).toHaveBeenCalledOnce()
  })

  it('drops disposed non-built-in shortcuts from the settings reference', () => {
    const registry = createShortcutRegistry()
    const remove = registry.register({ id: 'plugin.run', label: 'Run plugin', keys: ['shift+r'], scope: 'global', handler: vi.fn() })
    expect(registry.reference.has('plugin.run')).toBe(true)
    remove()
    expect(registry.reference.has('plugin.run')).toBe(false)
    // A stale disposer must not remove a later registration with the same id.
    registry.register({ id: 'plugin.run', label: 'Run plugin again', keys: ['shift+r'], scope: 'global', handler: vi.fn() })
    remove()
    expect(registry.reference.get('plugin.run')?.label).toBe('Run plugin again')
    // Built-in metadata survives its handler being replaced and released.
    registry.register({ id: 'global.theme', label: 'Theme', keys: ['mod+shift+d'], scope: 'global', handler: vi.fn() })()
    expect(registry.reference.get('global.theme')?.label).toBe('Toggle dark mode')
  })

  it('switches canvas tools with H/V while preserving editable input and scope ownership', () => {
    const registry = createShortcutRegistry()
    const canvas = createCanvasStore()
    const remove = registerCanvasShortcuts(registry, canvas, createCanvasFrames(canvas))
    expect(registry.handle(keyboard('h'), ['canvas'], false)).toBe(true)
    expect(canvas.tool).toBe('pan')
    expect(registry.handle(keyboard('v'), ['global'], false)).toBe(false)
    expect(registry.handle(keyboard('v', { target: { closest: () => ({}) } as unknown as EventTarget }), ['canvas'], false)).toBe(false)
    expect(canvas.tool).toBe('pan')
    expect(registry.handle(keyboard('v'), ['canvas'], false)).toBe(true)
    expect(canvas.tool).toBe('select')
    remove()
    expect(registry.handle(keyboard('h'), ['canvas'], false)).toBe(false)
    expect(canvas.tool).toBe('select')
  })

  it('selects Measure with M only for eligible frame and leaves through V/H', () => {
    const registry = createShortcutRegistry()
    const canvas = createCanvasStore()
    const frames = createCanvasFrames(canvas)
    const remove = registerCanvasShortcuts(registry, canvas, frames)
    canvas.selectedFrame = 'frame'
    expect(registry.handle(keyboard('m'), ['canvas'], false)).toBe(false)
    const iframe = { src: 'https://book.test/preview', contentWindow: {}, ownerDocument: { defaultView: { location: { href: 'https://book.test/', origin: 'https://book.test' } } } } as HTMLIFrameElement
    frames.registerFrame({ id: 'frame', storyId: 'story', variantId: 'variant', iframe, documentId: 'document', rect: { x: 0, y: 0, width: 720, height: 640 } })
    try {
      for (const event of [keyboard('m', { shiftKey: true }), keyboard('m', { repeat: true }), keyboard('m', { target: { closest: () => ({}) } as unknown as EventTarget })]) {
        expect(registry.handle(event, ['canvas'], false)).toBe(false)
      }
      expect(registry.handle(keyboard('m'), ['global'], false)).toBe(false)
      expect(canvas.tool).toBe('select')
      expect(registry.handle(keyboard('m'), ['canvas'], false)).toBe(true)
      expect(registry.handle(keyboard('m'), ['canvas'], false)).toBe(true)
      expect(canvas.tool).toBe('measure')
      expect(registry.hint('canvas.measure')).toBe('M')
      expect(registry.hint('global.show-ui')).toBe('Esc')
      expect(registry.handle(keyboard('v'), ['canvas'], false)).toBe(true)
      expect(canvas.tool).toBe('select')
      registry.handle(keyboard('m'), ['canvas'], true)
      registry.handle(keyboard('h'), ['canvas'], true)
      expect(canvas.tool).toBe('pan')
      frames.getFrame('frame')!.documentId = null
      expect(registry.handle(keyboard('m'), ['canvas'], true)).toBe(false)
      expect(canvas.tool).toBe('pan')
    }
    finally { remove() }
    expect(registry.handle(keyboard('m'), ['canvas'], false)).toBe(false)
    expect(registry.reference.get('canvas.measure')?.keys).toEqual(['m'])
  })
})
