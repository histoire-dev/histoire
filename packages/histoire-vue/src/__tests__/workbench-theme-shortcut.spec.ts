import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useWorkbenchKeyboard } from '../../../histoire-app/src/app/standalone/keyboard.js'
import { createShortcutRegistry } from '../../../histoire-app/src/app/util/shortcuts.js'
import { sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { HistoireProvider } from '../provider/HistoireProvider.js'
import { HISTOIRE_TOGGLE_UI, requestHistoireRuntimeAction } from '../provider/shortcuts.js'

vi.mock('@histoire/vue/internal', async () => (await import('./fixtures/virtual-modules.js')).histoireInternalModule())

/** Mount the real workbench keyboard lifecycle against a real provider and settings session. */
async function keyboardFixture(hideTheme = false) {
  const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, sourceFixture().adapters)
  const shortcuts = createShortcutRegistry()
  const canvasAction = vi.fn()
  shortcuts.register({ id: 'canvas.letter', label: 'Canvas letter', keys: ['v'], scope: 'canvas', handler: canvasAction })
  const Host = defineComponent({
    setup() {
      useWorkbenchKeyboard({ shortcuts, scopes: () => ['canvas', 'global'], dev: true, hideTheme, error: () => {} })
      // The workbench wraps its inspector in a provider of its own; other nested providers are embeds.
      return () => [
        h('input', { 'aria-label': 'Story text' }),
        h(HistoireProvider, { session, class: 'histoire-selected-inspector' }, { default: () => h('input', { 'aria-label': 'Inspector field' }) }),
        h(HistoireProvider, { session, class: 'embedded-book' }, { default: () => h('input', { 'aria-label': 'Embedded field' }) }),
      ]
    },
  })
  await session.connect()
  await session.settings.update({ colorScheme: 'light' })
  const wrapper = mount(HistoireProvider, { props: { session }, attachTo: document.body, slots: { default: () => h(Host) } })
  const outside = document.body.appendChild(document.createElement('button'))
  return { wrapper, outside, canvasAction,
    /** Color scheme the user currently sees. */
    scheme: () => session.getSnapshot().settings.colorScheme,
    /** Press the theme shortcut on an element; reports whether the browser default was claimed. */
    async press(target: Element) {
      const event = new KeyboardEvent('keydown', { key: 'D', metaKey: true, shiftKey: true, bubbles: true, cancelable: true })
      target.dispatchEvent(event)
      await Promise.resolve()
      return event.defaultPrevented
    },
    /** Release the provider before its session. */
    async close() {
      wrapper.unmount()
      outside.remove()
      await session.dispose()
    } }
}

describe('workbench theme shortcut', () => {
  it('toggles from the workbench, from a page with nothing focused and from a story frame', async () => {
    const fixture = await keyboardFixture()
    const root = fixture.wrapper.element as HTMLElement
    try {
      expect(await fixture.press(fixture.wrapper.get('input').element)).toBe(true)
      await vi.waitFor(() => expect(fixture.scheme()).toBe('dark'))
      // Fresh loads and removed controls leave key events on the page body.
      expect(await fixture.press(document.body)).toBe(true)
      await vi.waitFor(() => expect(fixture.scheme()).toBe('light'))
      requestHistoireRuntimeAction(root, 'toggle-theme')
      await vi.waitFor(() => expect(fixture.scheme()).toBe('dark'))
      // Nothing focused reaches page-wide actions only, never canvas tools.
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', bubbles: true }))
      expect(fixture.canvasAction).not.toHaveBeenCalled()
    }
    finally { await fixture.close() }
  })

  it('treats its own inspector as part of the workbench, unlike other nested providers', async () => {
    const fixture = await keyboardFixture()
    const root = fixture.wrapper.element as HTMLElement
    const inspector = fixture.wrapper.get('.histoire-selected-inspector').element as HTMLElement
    const embedded = fixture.wrapper.get('.embedded-book').element as HTMLElement
    const hideUi = vi.fn()
    root.addEventListener(HISTOIRE_TOGGLE_UI, event => event.target === root && hideUi())
    try {
      expect(await fixture.press(fixture.wrapper.get('[aria-label="Inspector field"]').element)).toBe(true)
      await vi.waitFor(() => expect(fixture.scheme()).toBe('dark'))
      // Custom controls report their shortcuts to the inspector's provider.
      requestHistoireRuntimeAction(inspector, 'toggle-theme')
      await vi.waitFor(() => expect(fixture.scheme()).toBe('light'))
      requestHistoireRuntimeAction(inspector, 'toggle-ui')
      expect(hideUi).toHaveBeenCalledOnce()
      expect(await fixture.press(fixture.wrapper.get('[aria-label="Embedded field"]').element)).toBe(false)
      requestHistoireRuntimeAction(embedded, 'toggle-theme')
      requestHistoireRuntimeAction(embedded, 'toggle-ui')
      await Promise.resolve()
      expect(fixture.scheme()).toBe('light')
      expect(hideUi).toHaveBeenCalledOnce()
    }
    finally { await fixture.close() }
  })

  it('leaves keys focused elsewhere on the host page alone and stops after unmount', async () => {
    const fixture = await keyboardFixture()
    try {
      expect(await fixture.press(fixture.outside)).toBe(false)
      expect(fixture.scheme()).toBe('light')
      fixture.wrapper.unmount()
      expect(await fixture.press(document.body)).toBe(false)
    }
    finally { await fixture.close() }
  })

  it('leaves the shortcut and frame intent inert when the theme switch is hidden', async () => {
    const fixture = await keyboardFixture(true)
    try {
      expect(await fixture.press(document.body)).toBe(false)
      requestHistoireRuntimeAction(fixture.wrapper.element as HTMLElement, 'toggle-theme')
      await Promise.resolve()
      expect(fixture.scheme()).toBe('light')
    }
    finally { await fixture.close() }
  })
})
