import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CanvasFrame from '../../../histoire-app/src/app/components/canvas/CanvasFrame.vue'
import CanvasMatrixPrimary from '../../../histoire-app/src/app/components/canvas/CanvasMatrixPrimary.vue'
import { layoutCanvasFrames, visibleCanvasFrames } from '../../../histoire-app/src/app/components/canvas/frame-layout.js'
import { clientToCanvas } from '../../../histoire-app/src/app/components/canvas/pan/usePanZoom.js'
import { createFrameSnapshotStore } from '../../../histoire-app/src/app/components/canvas/snapshots/store.js'
import { deferred } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { canvasLifetimeFixture } from './fixtures/canvas-lifetime.js'
import { replica } from './fixtures/frame-replica.js'

vi.mock('../../../histoire-app/src/app/components/canvas/frame-replica.js', async () => (await import('./fixtures/frame-replica.js')).frameReplicaModule())

const lifetimeFixture = canvasLifetimeFixture.bind(null, replica.create)
afterEach(async () => {
  window.localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('canvas frame runtime lifetime', () => {
  it('delivers global theme and isolated overrides to retained runtime documents', async () => {
    const test = await lifetimeFixture()
    await test.canonical.settings.update({ backgroundColor: 'transparent', checkerboard: true, checkerboardTheme: 'dark' })
    await flushPromises()
    const first = test.wrapper.findAllComponents(CanvasFrame)[0]
    const id = first.props('frame').id
    expect(test.children.every(child => child.session.getSnapshot().settings.checkerboardTheme === 'dark')).toBe(true)
    test.canvas.setFrameBackground(id, 'transparent', true, 'light')
    await flushPromises()
    const child = test.children.find(child => child.session.getSnapshot().selection?.variantId === first.props('frame').variantId)!
    expect(child.session.getSnapshot().settings.checkerboardTheme).toBe('light')
    expect(test.children.filter(value => value !== child).every(value => value.session.getSnapshot().settings.checkerboardTheme === 'dark')).toBe(true)
    expect(test.canonical.getSnapshot().settings.checkerboardTheme).toBe('dark')
    delete test.canvas.frameBackgrounds[id]
    await flushPromises()
    expect(child.session.getSnapshot().settings.checkerboardTheme).toBe('dark')
  })

  it('shows only selected Single variant and resizes its owned document without remounting', async () => {
    const test = await lifetimeFixture()
    test.arrange.value = 'single'
    await flushPromises()
    expect(test.wrapper.findAllComponents(CanvasFrame)).toHaveLength(1)
    const frame = test.wrapper.getComponent(CanvasFrame)
    const iframe = frame.get('iframe').element
    expect(frame.props('width')).toBe(1768)
    expect(frame.props('height')).toBe(968)
    test.dimensions.width = 1200
    test.resize.deliver()
    await flushPromises()
    // Native resize publication waits for the next animation frame.
    await vi.waitFor(() => expect(test.wrapper.getComponent(CanvasFrame).props('width')).toBe(1168))
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    test.canvas.singleViewport.mode = 'fixed'
    await test.canonical.settings.update({ responsiveWidth: 390, responsiveHeight: 844 })
    await flushPromises()
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    expect(test.wrapper.getComponent(CanvasFrame).props('width')).toBe(390)
    expect(test.wrapper.getComponent(CanvasFrame).props('height')).toBe(844)
    const owner = test.children.at(-1)!
    expect(owner.session.getSnapshot().settings).toMatchObject({ responsiveWidth: 390, responsiveHeight: 844, rotate: false })
    test.canvas.setZoom(0.5)
    await flushPromises()
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    expect(owner.session.getSnapshot().settings).toMatchObject({ responsiveWidth: 390, responsiveHeight: 844 })
    expect(test.wrapper.getComponent(CanvasFrame).props('width')).toBe(390)
    const zoomWheel = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, cancelable: true, bubbles: true })
    test.viewport.element.dispatchEvent(zoomWheel)
    await flushPromises()
    expect(zoomWheel.defaultPrevented).toBe(true)
    expect(test.canvas.effectiveZoom).toBeGreaterThan(0.5)
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    await test.canonical.selection.select({ storyId: 'a:b', variantId: 'other' })
    await flushPromises()
    expect(test.wrapper.findAll('iframe')).toHaveLength(1)
    expect(test.wrapper.getComponent(CanvasFrame).props('frame').variantId).toBe('other')
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    expect(test.children.at(-1)).toBe(owner)
    expect(owner.session.getSnapshot().selection?.variantId).toBe('other')
    await test.canonical.selection.select({ storyId: 'a:b', variantId: 'c' })
    await flushPromises()
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    expect(test.children.at(-1)).toBe(owner)
    expect(owner.session.getSnapshot().selection?.variantId).toBe('c')
    expect(test.viewport.emitted('selectedSession')?.at(-1)).toEqual([test.children.at(-1)!.session])
    const wheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true })
    test.viewport.element.dispatchEvent(wheel)
    expect(wheel.defaultPrevented).toBe(false)
  })

  it('directly resizes Single dimensions, persists once, and retains its runtime document', async () => {
    const test = await lifetimeFixture()
    test.arrange.value = 'single'
    await flushPromises()
    const frame = test.wrapper.getComponent(CanvasFrame)
    const iframe = frame.get('iframe').element
    const owner = test.children.at(-1)!
    const update = vi.spyOn(test.canonical.settings, 'update')
    const width = test.wrapper.get('[aria-label="Resize viewport width"]')

    await width.trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()

    expect(test.canvas.singleViewport.mode).toBe('fixed')
    expect(test.canvas.zoom).toBe(1)
    expect(test.canvas.singleViewportDraft).toBeNull()
    expect(test.wrapper.getComponent(CanvasFrame).props()).toMatchObject({ width: 1776, height: 968 })
    expect(test.wrapper.getComponent(CanvasFrame).get('iframe').element).toBe(iframe)
    expect(test.canonical.getSnapshot().settings).toMatchObject({ responsiveWidth: 1776, responsiveHeight: 968, rotate: false })
    expect(owner.session.getSnapshot().settings).toMatchObject({ responsiveWidth: 1776, responsiveHeight: 968, rotate: false })
    expect(update).toHaveBeenCalledOnce()
  })

  it('preserves logical rotation and hides direct resize chrome when unavailable', async () => {
    const test = await lifetimeFixture()
    test.arrange.value = 'single'
    test.canvas.setSingleViewportMode('fixed')
    await test.canonical.settings.update({ responsiveWidth: 844, responsiveHeight: 390, rotate: true })
    await flushPromises()

    expect(test.wrapper.getComponent(CanvasFrame).props()).toMatchObject({ width: 390, height: 844 })
    await test.wrapper.get('[aria-label="Resize viewport width"]').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(test.canonical.getSnapshot().settings).toMatchObject({ responsiveWidth: 844, responsiveHeight: 398, rotate: true })

    test.uiHidden.value = true
    await flushPromises()
    expect(test.wrapper.find('[aria-label="Resize viewport width"]').exists()).toBe(false)
    expect(test.wrapper.find('[aria-label="Resize viewport height"]').exists()).toBe(false)
  })

  it('does not expose direct resize chrome for responsive-disabled variants', async () => {
    const test = await lifetimeFixture(2, 2, 0.5, true)
    test.arrange.value = 'single'
    await flushPromises()
    expect(test.wrapper.find('[aria-label="Resize viewport width"]').exists()).toBe(false)
    expect(test.wrapper.find('[aria-label="Resize viewport height"]').exists()).toBe(false)
  })

  it('keeps predecessor and destination documents across canvas and canonical selection', async () => {
    const test = await lifetimeFixture()
    const frames = test.wrapper.findAllComponents(CanvasFrame)
    const originals = frames.map(frame => frame.get('iframe').element)
    const firstOwner = test.children.find(child => child.session.getSnapshot().selection?.variantId === 'c')!
    const secondOwner = test.children.find(child => child.session.getSnapshot().selection?.variantId === 'other')!
    await frames[1].get('button').trigger('click')
    await flushPromises()
    expect(test.canonical.getSnapshot().selection?.variantId).toBe('other')
    expect(test.viewport.emitted('selectedSession')?.at(-1)).toEqual([secondOwner.session])
    await test.canonical.selection.select({ storyId: 'a:b', variantId: 'c' })
    await flushPromises()
    expect(test.viewport.emitted('selectedSession')?.at(-1)).toEqual([firstOwner.session])
    expect(test.wrapper.findAll('iframe').map(frame => frame.element)).toEqual(originals)
    expect(originals.every(frame => frame.isConnected)).toBe(true)
    expect(test.children).toHaveLength(2)
    expect(test.children.every(child => child.source.surfaceClose.mock.calls.length === 0)).toBe(true)
  })

  it('evicts within budget and restores edited state before replacement becomes ready', async () => {
    const test = await lifetimeFixture(1)
    const first = test.children[0]
    await first.session.state.patch({ label: 'Retained edit' })
    await test.canonical.selection.select({ storyId: 'a:b', variantId: 'other' })
    await flushPromises()
    expect(first.source.surfaceClose).toHaveBeenCalledOnce()
    expect(test.wrapper.findAll('iframe')).toHaveLength(1)
    const restored = deferred<void>()
    test.prepareChild.mockImplementationOnce((child) => {
      const dispatch = child.source.request.getMockImplementation()!
      child.source.request.mockImplementation((command, payload) => command === 'state.patch'
        ? restored.promise.then(() => dispatch(command, payload))
        : dispatch(command, payload))
    })
    await test.canonical.selection.select({ storyId: 'a:b', variantId: 'c' })
    await flushPromises()
    const replacement = test.children.at(-1)!
    expect(replacement.source.request).toHaveBeenCalledWith('state.patch', expect.objectContaining({ label: 'Retained edit' }), expect.anything())
    expect(test.viewport.emitted('selectedSession')?.at(-1)).toEqual([undefined])
    restored.resolve()
    await flushPromises()
    expect(replacement.session.getSnapshot().state?.value).toMatchObject({ label: 'Retained edit' })
    expect(test.viewport.emitted('selectedSession')?.at(-1)).toEqual([replacement.session])
    expect(test.wrapper.findAll('iframe')).toHaveLength(1)
  })

  it('serializes rapid Matrix primary release and leaves Grid without a hidden duplicate', async () => {
    const test = await lifetimeFixture()
    expect(test.source.adapters.mount).not.toHaveBeenCalled()
    test.matrix.activate('a:b', [{ name: 'enabled', values: [false, true] }, { name: 'active', values: [false, true] }], {})
    test.arrange.value = 'matrix'
    await flushPromises()
    expect(test.source.adapters.mount).toHaveBeenCalledOnce()
    const released = deferred<void>()
    test.source.surfaceClose.mockImplementationOnce(() => released.promise)
    test.arrange.value = 'grid'
    await flushPromises()
    test.arrange.value = 'matrix'
    await flushPromises()
    expect(test.source.adapters.mount).toHaveBeenCalledOnce()
    released.resolve()
    await flushPromises()
    expect(test.source.adapters.mount).toHaveBeenCalledTimes(2)
    expect(test.wrapper.getComponent(CanvasMatrixPrimary).props('active')).toBe(true)
  })

  it('bounds large stories to visible frames and selected owner while restoring cached variants during pan', async () => {
    const test = await lifetimeFixture(2, 1000, 0.1)
    // Reuse the IndexedDB emulator installed for the snapshot store tests.
    const require = createRequire(resolve(__dirname, '../../../histoire/package.json'))
    vi.stubGlobal('indexedDB', require('fake-indexeddb').indexedDB)
    const key = JSON.stringify([test.canonical.getSnapshot().source!.sourceId, 'a:b', 'variant-999', false])
    await createFrameSnapshotStore().put(key, { htmlAttributes: {}, bodyAttributes: {}, body: '<p>Cached last variant</p>', css: '' })
    test.canvas.panning = true
    await flushPromises()
    const firstWindow = test.wrapper.findAllComponents(CanvasFrame)

    expect(firstWindow.length).toBeGreaterThan(0)
    expect(firstWindow.length).toBeLessThan(30)
    expect(firstWindow.some(frame => frame.props('frame').variantId === 'c')).toBe(true)

    const first = firstWindow[0]
    const variants = test.source.descriptor.catalog.stories[0].variants
    const lastFrame = layoutCanvasFrames('a:b', variants.map(variant => variant.id), {
      width: first.props('width'),
      height: first.props('height'),
    }, 'grid', 3, test.canvas.effectiveZoom).at(-1)!
    test.canvas.panOffset = { x: 0, y: 500 - lastFrame.y * test.canvas.effectiveZoom }
    await flushPromises()

    const finalWindow = test.wrapper.findAllComponents(CanvasFrame)
    expect(finalWindow.length).toBeGreaterThan(0)
    expect(finalWindow.length).toBeLessThan(30)
    expect(finalWindow.some(frame => frame.props('frame').variantId === 'variant-999')).toBe(true)
    expect(finalWindow.some(frame => frame.props('frame').variantId === 'c')).toBe(true)

    const last = finalWindow.find(frame => frame.props('frame').variantId === 'variant-999')!
    await vi.waitFor(() => expect(last.element.querySelector('iframe[srcdoc]')?.getAttribute('srcdoc')).toContain('Cached last variant'), { timeout: 1500 })
    expect(last.find('iframe:not([srcdoc])').exists()).toBe(false)
    expect(last.text()).toBe('Variant 999')

    const allFrames = layoutCanvasFrames('a:b', variants.map(variant => variant.id), {
      width: first.props('width'),
      height: first.props('height'),
    }, 'grid', 3, test.canvas.effectiveZoom)
    const origin = clientToCanvas({ x: 0, y: 0 }, test.canvas.effectiveZoom, test.canvas.panOffset)
    const visible = visibleCanvasFrames(allFrames, {
      ...origin,
      width: test.canvas.viewport.width / test.canvas.effectiveZoom,
      height: test.canvas.viewport.height / test.canvas.effectiveZoom,
    })
    const expected = new Set(visible.map(frame => frame.variantId))
    expected.add('c')
    expect(new Set(finalWindow.map(frame => frame.props('frame').variantId))).toEqual(expected)
    test.prepareChild.mockImplementation((child) => {
      child.source.descriptor.catalog.stories[0].variants = variants
    })
    test.canvas.panning = false
    await last.get('button').trigger('click')
    await vi.waitFor(() => {
      expect(last.find('iframe:not([srcdoc])').exists()).toBe(true)
      expect(last.find('iframe[srcdoc]').exists()).toBe(false)
    })
  })
})
