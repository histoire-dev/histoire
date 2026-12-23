// @vitest-environment jsdom
import { EVENT_SEND, RUNTIME_FOCUS, VARIANT_READY } from '@histoire/protocol'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createInspectorEventCounter } from '../../../../../histoire-app/src/app/components/inspector/state.js'
import { logEvent } from '../../../../../histoire-app/src/app/util/events.js'
import { installRuntimeEventScope } from '../../../../../histoire-app/src/app/util/runtime-events.js'
import { previewHostMessaging } from '../../virtual/preview-runtime/host-messaging.js'
import { previewRuntimeService } from '../../virtual/preview-runtime/runtime-service.js'
import { createRuntimeFrameFixture, publishFrameMessage } from '../utils/embed/runtime-frame.js'

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.stubGlobal('ResizeObserver', class {
    /** Geometry does not affect event ownership. */
    observe = vi.fn()
    /** Fixture releases observer when primary runtime retires. */
    disconnect = vi.fn()
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Execute real generated services; layout/channels stay outside event regression. */
function installGeneratedEventService(window: Record<string, any>, story: { value: { id: string } }, initialSelection: { controls?: boolean } = {}) {
  // eslint-disable-next-line no-new-func -- generated preview setup is emitted source text
  return new Function('window', 'story', 'variant', 'initialSelection', 'histoireConfig', 'observeRuntimeLayout', 'installRuntimeHostChannels', 'installRuntimeEventScope', 'RUNTIME_FOCUS', `
    ${previewHostMessaging()}
    ${previewRuntimeService()}
    return {
      close: closeRuntimeEvents,
      select(version) { previewSelectionVersion = version },
    }
  `)(window, story, { value: { id: 'c' } }, initialSelection, {}, () => ({ close() {} }), () => ({ close() {} }), installRuntimeEventScope, RUNTIME_FOCUS) as {
    /** Retire document-owned event publication. */
    close: () => void
    /** Simulate version accepted by separately covered PREVIEW_SYNC handler. */
    select: (version: number) => void
  }
}

it('publishes story logEvent through current runtime owner and updates unseen events', async () => {
  const fixture = await createRuntimeFrameFixture({ standalone: true, extraVariants: ['second'] })
  const frame = fixture.container.querySelector('iframe')!
  const host = window
  const cell = document.createElement('div')
  cell.setAttribute('data-histoire-runtime-content', '')
  cell.setAttribute('data-histoire-variant-id', 'c')
  const button = document.createElement('button')
  cell.append(button)
  document.body.append(cell)
  const messages: Record<string, any>[] = []
  const location = new URL(frame.src)
  const sandbox: Record<string, any> = {
    location,
    postMessage: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    frameElement: { ownerDocument: { defaultView: {
      postMessage(payload: Record<string, any>, origin: string) {
        messages.push(payload)
        host.dispatchEvent(new MessageEvent('message', { source: frame.contentWindow, origin, data: payload }))
      },
    } } },
  }
  // Cypress patches parent while loading its iframe; runtime's real host lookup
  // must still be used by public story callbacks, not only readiness messages.
  sandbox.parent = sandbox
  const counter = createInspectorEventCounter()
  vi.stubGlobal('window', sandbox)
  vi.stubGlobal('location', location)
  const runtime = installGeneratedEventService(sandbox, { value: { id: 'a:b' } })
  try {
    // Frame listener is attached to host before globals are replaced.
    vi.stubGlobal('window', host)
    publishFrameMessage(frame, VARIANT_READY)
    await fixture.primary.ready
    expect(counter.observe(fixture.session.getSnapshot(), false)).toBe(0)
    vi.stubGlobal('window', sandbox)
    let logged: Promise<void> | undefined
    button.addEventListener('click', () => logged = logEvent('My event', { a: 'Hello', b: 'World' }))
    button.click()
    await logged
    expect(fixture.session.getSnapshot().events.items).toHaveLength(1)
    expect(sandbox.postMessage).not.toHaveBeenCalled()
    expect(messages[0]).toMatchObject({ type: EVENT_SEND, selectionVersion: 0, documentId: location.searchParams.get('documentId'), storyId: 'a:b', variantId: 'c' })
    expect(fixture.session.getSnapshot().events.items[0].payload).toEqual({ name: 'My event', argument: { a: 'Hello', b: 'World' } })
    expect(counter.observe(fixture.session.getSnapshot(), false)).toBe(1)
    expect(counter.observe(fixture.session.getSnapshot(), true)).toBe(0)

    vi.stubGlobal('window', host)
    const selection = fixture.session.selection.select({ storyId: 'a:b', variantId: 'second' })
    publishFrameMessage(frame, VARIANT_READY, undefined, { variantId: 'second', selectionVersion: 1 })
    await selection
    expect(counter.observe(fixture.session.getSnapshot(), false)).toBe(0)
    vi.stubGlobal('window', sandbox)
    await logEvent('stale callback', {}, { storyId: 'a:b', variantId: 'second' })
    expect(fixture.session.getSnapshot().events.items).toHaveLength(0)
    runtime.select(1)
    await logEvent('current callback', 2, { storyId: 'a:b', variantId: 'second' })
    expect(messages.at(-1)).toMatchObject({ selectionVersion: 1, variantId: 'second' })
    expect(fixture.session.getSnapshot().events.items).toHaveLength(1)
    expect(counter.observe(fixture.session.getSnapshot(), false)).toBe(1)
  }
  finally {
    runtime.close()
    vi.stubGlobal('window', host)
    cell.remove()
    await fixture.close()
  }
})

/** Sandbox window with real key dispatch whose host only records published messages. */
function keyboardSandbox(url: string, deliver: (payload: Record<string, any>) => void) {
  const keys = new EventTarget()
  const sandbox: Record<string, any> = {
    location: new URL(url),
    addEventListener: keys.addEventListener.bind(keys),
    removeEventListener: keys.removeEventListener.bind(keys),
    dispatchEvent: keys.dispatchEvent.bind(keys),
    frameElement: { ownerDocument: { defaultView: { postMessage: deliver } } },
  }
  sandbox.parent = sandbox
  return sandbox
}

/** Press a Control shortcut inside one sandbox window; theme (Shift+D) by default. */
function pressShortcut(sandbox: Record<string, any>, key = 'D', shiftKey = true): boolean {
  const event = new KeyboardEvent('keydown', { key, shiftKey, ctrlKey: true, cancelable: true })
  sandbox.dispatchEvent(event)
  return event.defaultPrevented
}

it.each([
  // The standalone workbench has a theme switch; native and SDK hosts keep the browser default.
  { host: 'standalone workbench', standalone: true, claimed: true, intents: [{ focused: true, action: 'toggle-theme' }] },
  { host: 'embedding', standalone: false, claimed: false, intents: [] },
])('claims the theme shortcut in a story frame of the $host host: $claimed', async ({ standalone, claimed, intents }) => {
  const fixture = await createRuntimeFrameFixture({ standalone })
  const frame = fixture.container.querySelector('iframe')!
  const host = window
  // The fixture serves frames from another origin than jsdom; a real host shares its frame's origin.
  const sandbox = keyboardSandbox(frame.src, data => host.dispatchEvent(new MessageEvent('message', { source: frame.contentWindow, origin: host.location.origin, data })))
  vi.stubGlobal('window', sandbox)
  const runtime = installGeneratedEventService(sandbox, { value: { id: 'a:b' } })
  try {
    vi.stubGlobal('window', host)
    publishFrameMessage(frame, VARIANT_READY)
    await fixture.primary.ready
    expect(pressShortcut(sandbox)).toBe(claimed)
    expect(fixture.messages.filter(message => message.event === 'focus.changed').map(message => message.payload)).toEqual(intents)
  }
  finally {
    vi.stubGlobal('window', sandbox)
    runtime.close()
    vi.stubGlobal('window', host)
    await fixture.close()
  }
})

it('publishes the theme shortcut from a custom controls document of the standalone workbench', () => {
  const messages: Record<string, any>[] = []
  const sandbox = keyboardSandbox('http://localhost/book/__sandbox.html?purpose=controls&standalone=true', payload => messages.push(payload))
  vi.stubGlobal('window', sandbox)
  const runtime = installGeneratedEventService(sandbox, { value: { id: 'a:b' } }, { controls: true })
  try {
    expect(pressShortcut(sandbox)).toBe(true)
    expect(messages).toEqual([expect.objectContaining({ type: RUNTIME_FOCUS, action: 'toggle-theme', storyId: 'a:b', variantId: 'c' })])
  }
  finally { runtime.close() }
})

it('leaves every shortcut in an embedding host\'s controls document to that host', () => {
  const messages: Record<string, any>[] = []
  const sandbox = keyboardSandbox('http://localhost/book/__sandbox.html?purpose=controls', payload => messages.push(payload))
  vi.stubGlobal('window', sandbox)
  const runtime = installGeneratedEventService(sandbox, { value: { id: 'a:b' } }, { controls: true })
  try {
    expect([pressShortcut(sandbox), pressShortcut(sandbox, 'k', false), pressShortcut(sandbox, 'H')]).toEqual([false, false, false])
    expect(messages).toEqual([])
  }
  finally { runtime.close() }
})
