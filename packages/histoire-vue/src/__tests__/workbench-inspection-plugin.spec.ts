import type { CanvasScopedContext } from '../../../histoire-plugin-kit/src/index.js'
import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, onTestFinished } from 'vitest'
import plugin from '../../../../examples/plugin-inspection/src/client.js'
import { createCanvasFrames } from '../../../histoire-app/src/app/composables/canvas-settings.js'
import { createCanvasScopedContext, createCanvasService } from '../../../histoire-app/src/app/extensions/canvas-service.js'
import { createCanvasStore } from '../../../histoire-app/src/app/stores/canvas.js'
import { deferred, sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { createTestWorkbenchHost, pluginEntry } from '../../../histoire/src/node/__tests__/utils/workbench-extensions.js'

/** Real connected session with optional admitted actor. */
async function sourceSession(inspection: Record<string, { available: boolean }>, mountActor: boolean) {
  const source = sourceFixture()
  source.descriptor.inspection = inspection
  const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, source.adapters)
  onTestFinished(() => session.dispose())
  await session.connect()
  await session.selection.select({ storyId: 'a:b', variantId: 'c' })
  if (mountActor) await session.mount(document.createElement('div'), { surface: 'preview' }).ready
  return { source, session }
}

/** Extension host with the example plugin, a canonical source and one admitted selected frame. */
async function fixture(rootGrants: Record<string, { available: boolean }>, actorGrants: Record<string, { available: boolean }>) {
  const root = await sourceSession(rootGrants, false)
  const actor = await sourceSession(actorGrants, true)
  const { workbench, targets } = createTestWorkbenchHost({ session: root.session, plugins: [pluginEntry(plugin)] })
  workbench.selectedFrame.publish(actor.session, 'selected')
  onTestFinished(() => workbench.dispose())
  await workbench.host.ready
  /** Inspector tabs the selected frame currently offers. */
  const ids = () => {
    const context = workbench.selectedFrame.current()?.context
    return context ? workbench.host.available('inspector.tab', context).map(item => item.id) : []
  }
  return { root, actor, workbench, targets, ids }
}

/** Grants variant inspection. */
const VARIANT = { variant: { available: true } }

describe('example inspection plugin availability', () => {
  it('offers the tab only while the source and the selected frame both grant inspection', async () => {
    const { root, actor, ids } = await fixture(VARIANT, VARIANT)
    expect(ids()).toEqual(['inspection:state'])
    root.source.descriptor.inspection = { variant: { available: false } }
    root.source.emitCatalog()
    expect(ids()).toEqual([])
    root.source.descriptor.inspection = VARIANT
    root.source.emitCatalog()
    expect(ids()).toEqual(['inspection:state'])
    actor.source.descriptor.inspection = { variant: { available: false } }
    actor.source.emitCatalog()
    actor.source.ready()
    expect(ids()).toEqual([])
    actor.source.descriptor.inspection = VARIANT
    actor.source.emitCatalog()
    actor.source.ready()
    expect(ids()).toEqual(['inspection:state'])
    root.source.emitDisconnect()
    expect(ids()).toEqual([])
    await root.session.connect()
    expect(ids()).toEqual(['inspection:state'])
  })

  it('does not offer a frame denied by its own runtime and keeps ignoring the previous frame', async () => {
    const { root, actor, workbench, ids } = await fixture(VARIANT, VARIANT)
    expect(ids()).toEqual(['inspection:state'])
    const denied = await sourceSession({ variant: { available: false } }, true)
    workbench.selectedFrame.publish(denied.session, 'selected')
    expect(ids()).toEqual([])
    actor.source.emitCatalog()
    actor.source.ready()
    expect(ids()).toEqual([])
    expect(root.session.getSnapshot().selection).toEqual({ storyId: 'a:b', variantId: 'c' })
  })

  it('rejects a frame from an older source revision until it updates', async () => {
    const { root, actor, ids } = await fixture(VARIANT, VARIANT)
    expect(ids()).toEqual(['inspection:state'])
    root.source.descriptor.revision = 'revision-2'
    root.source.emitCatalog()
    expect(ids()).toEqual([])
    actor.source.ready()
    expect(ids()).toEqual([])
    actor.source.descriptor.revision = 'revision-2'
    actor.source.emitCatalog()
    actor.source.ready()
    expect(ids()).toEqual(['inspection:state'])
  })

  it.each([
    ['DOM', { dom: { available: true } }],
    ['components', { components: { available: true } }],
    ['audit', { accessibilityAudit: { available: true } }],
  ])('offers the tab when only %s inspection is granted by source and frame', async (_name, grants) => {
    const { ids } = await fixture(grants, grants)
    expect(ids()).toEqual(['inspection:state'])
  })

  it('offers nothing when the source grants a capability the frame lacks', async () => {
    const { ids } = await fixture({ components: { available: true } }, {})
    expect(ids()).toEqual([])
  })
})

/** Frame selected on a canvas whose geometry places it at known client coordinates. */
async function pickFixture() {
  const grants = { variant: { available: true }, pick: { available: true } }
  const { root, actor, workbench, targets } = await fixture(grants, grants)
  const original = actor.source.request.getMockImplementation()!
  let held: ReturnType<typeof deferred<unknown>> | undefined
  const owner = () => {
    const snapshot = actor.session.getSnapshot()
    return { sourceId: snapshot.source!.sourceId, epoch: snapshot.source!.epoch, revision: snapshot.source!.revision, runtimeId: snapshot.runtime.runtimeId, target: { storyId: 'a:b', variantId: 'c' } }
  }
  actor.source.request.mockImplementation((command, payload) => {
    if (command === 'inspection.pick') return held ? held.promise : Promise.resolve({ owner: owner(), observedAt: '2026-01-01T00:00:00Z', matched: true, selector: 'button' })
    return original(command, payload)
  })
  const canvas = createCanvasStore()
  const frames = createCanvasFrames(canvas)
  const viewport = document.createElement('div')
  const iframe = document.createElement('iframe')
  viewport.getBoundingClientRect = () => ({ left: 40, top: 100, width: 900, height: 600 }) as DOMRect
  iframe.getBoundingClientRect = () => ({ left: 100, top: 200, width: 200, height: 120 }) as DOMRect
  frames.registerFrame({ id: 'selected', storyId: 'a:b', variantId: 'c', rect: { x: 0, y: 0, width: 1000, height: 600 }, iframe, session: actor.session })
  // The frame scope the canvas hands tools, retired by the test to simulate a frame going away.
  const scope = workbench.frameScope({ key: 'selected', target: { storyId: 'a:b', variantId: 'c' } }, actor.session)
  const handle = createCanvasService({ canvas, frames, viewport: () => viewport, acquireFrame: async () => {
    throw new Error('Unexpected lease')
  }, frameContext: key => key === 'selected' && !scope.signal.aborted ? scope.context : null })
  const scoped = createCanvasScopedContext(workbench.context, handle.service)
  onTestFinished(() => {
    scoped.dispose()
    handle.dispose()
  })
  const tool = workbench.host.contributions('canvas.tool')[0]
  const event = { event: {} as PointerEvent, viewport: { x: 110, y: 130 }, canvas: { x: 0, y: 0 }, frame: { key: 'selected', target: { storyId: 'a:b', variantId: 'c' } } }
  /** Pick requests that reached the runtime. */
  const picks = () => actor.source.request.mock.calls.filter(([command]) => command === 'inspection.pick')
  return { root, actor, workbench, targets, scope, scoped, tool, event, picks, owner, hold: () => held = deferred<unknown>(), release: (value: unknown) => held?.resolve(value) }
}

describe('example inspection pick tool', () => {
  it('picks only the selected admitted frame at document coordinates', async () => {
    const { root, scoped, tool, event, picks, targets, workbench } = await pickFixture()
    expect(tool?.label).toBe('Pick element')
    expect(workbench.host.available('canvas.tool', scoped.context)).toHaveLength(1)
    tool.onPointerUp!(event, scoped.context)
    await flushPromises()
    expect(picks()[0]?.[1]).toMatchObject({ x: 250, y: 150, target: { storyId: 'a:b', variantId: 'c' } })
    expect(root.session.getSnapshot().selection).toEqual({ storyId: 'a:b', variantId: 'c' })
    expect(targets.inspectorTab).toHaveBeenCalledTimes(1)
    const count = picks().length
    tool.onPointerUp!({ ...event, frame: { key: 'other', target: { storyId: 'a:b', variantId: 'other' } } }, scoped.context)
    await flushPromises()
    expect(picks()).toHaveLength(count)
  })

  it('stays unavailable and idle on a canvas that cannot convert viewport points', async () => {
    const { scoped, tool, event, picks, workbench } = await pickFixture()
    const { viewportToFrame: _missing, ...legacyCanvas } = scoped.context.canvas
    const legacy = { ...scoped.context, canvas: legacyCanvas } as CanvasScopedContext
    expect(workbench.host.available('canvas.tool', scoped.context)).toHaveLength(1)
    expect(workbench.host.available('canvas.tool', legacy)).toHaveLength(0)
    tool.onPointerUp!(event, legacy)
    await flushPromises()
    expect(picks()).toHaveLength(0)
  })

  it('drops a held result once its frame retires', async () => {
    const { scope, scoped, tool, event, hold, release, owner, targets } = await pickFixture()
    hold()
    tool.onPointerUp!(event, scoped.context)
    await flushPromises()
    scope.retire()
    release({ owner: owner(), observedAt: '2026-01-01T00:00:00Z', matched: true, selector: 'late' })
    await flushPromises()
    expect(targets.inspectorTab).not.toHaveBeenCalled()
  })

  it('stops picking when the source withdraws the pick grant', async () => {
    const { root, scoped, tool, event, picks, workbench } = await pickFixture()
    root.source.descriptor.inspection = { variant: { available: true }, pick: { available: false } }
    root.source.emitCatalog()
    expect(workbench.host.available('canvas.tool', scoped.context)).toHaveLength(0)
    tool.onPointerUp!(event, scoped.context)
    await flushPromises()
    expect(picks()).toHaveLength(0)
  })
})
