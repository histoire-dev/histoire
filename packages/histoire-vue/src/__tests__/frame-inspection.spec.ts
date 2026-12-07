import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, onTestFinished } from 'vitest'
import { createFrameInspection } from '../../../histoire-app/src/app/extensions/frame-inspection.js'
import { deferred, sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'

/** Connected session selecting `variantId`, with its source transport double. */
async function connected(variantId: string, inspection: Record<string, { available: boolean }>, mountActor = true) {
  const source = sourceFixture()
  source.descriptor.inspection = inspection
  const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, source.adapters)
  onTestFinished(() => session.dispose())
  await session.connect()
  await session.selection.select({ storyId: 'a:b', variantId })
  if (mountActor) await session.mount(document.createElement('div'), { surface: 'preview' }).ready
  return { source, session }
}

/** Exact owner the transport double answers with for `session`. */
function ownerOf(session: Awaited<ReturnType<typeof connected>>['session'], variantId: string) {
  const snapshot = session.getSnapshot()
  return { sourceId: snapshot.source!.sourceId, epoch: snapshot.source!.epoch, revision: snapshot.source!.revision, runtimeId: snapshot.runtime.runtimeId!, target: { storyId: 'a:b', variantId } }
}

/** Frame inspection over a canonical source and one admitted frame of `variantId`. */
async function fixture(rootGrants: Record<string, { available: boolean }>, actorGrants: Record<string, { available: boolean }>, variantId = 'c') {
  const root = await connected(variantId, rootGrants, false)
  const actor = await connected(variantId, actorGrants)
  const lifetime = new AbortController()
  const original = actor.source.request.getMockImplementation()!
  actor.source.request.mockImplementation((command, payload) => {
    if (command === 'inspection.variant') return Promise.resolve({ inspection: 'variant', mode: 'live', owner: ownerOf(actor.session, variantId), observedAt: '2026-01-01T00:00:00Z', durationMs: 0, truncated: false, state: {}, propsAvailable: false, components: [], omittedValues: 0 })
    if (command === 'inspection.highlightClear') return Promise.resolve({ owner: (payload as any).expectedOwner, cleared: true })
    return original(command, payload)
  })
  const inspection = createFrameInspection({ frame: { key: variantId, target: { storyId: 'a:b', variantId } }, session: actor.session, source: root.session, signal: lifetime.signal })!
  return { root, actor, inspection, retire: () => lifetime.abort() }
}

describe('frame inspection', () => {
  it('grants a capability only when the source and the frame runtime both do', async () => {
    const { root, actor, inspection } = await fixture({ variant: { available: true }, dom: { available: true } }, { variant: { available: true }, dom: { available: false }, pick: { available: true } })
    expect(inspection.granted('variant')).toBe(true)
    expect(inspection.granted('dom')).toBe(false)
    expect(inspection.granted('pick')).toBe(false)
    root.source.descriptor.inspection = { variant: { available: false } }
    root.source.emitCatalog()
    expect(inspection.granted('variant')).toBe(false)
    root.source.descriptor.inspection = { variant: { available: true }, dom: { available: true } }
    root.source.emitCatalog()
    actor.source.descriptor.inspection = { variant: { available: true }, dom: { available: true } }
    actor.source.emitCatalog()
    actor.source.ready()
    expect(inspection.granted('dom')).toBe(true)
  })

  it('exposes the exact owner of its frame and none once the source moved on', async () => {
    const { root, actor, inspection } = await fixture({ variant: { available: true } }, { variant: { available: true } })
    expect(inspection.owner).toEqual(ownerOf(actor.session, 'c'))
    root.source.descriptor.revision = 'revision-2'
    root.source.emitCatalog()
    expect(inspection.owner).toBeUndefined()
    await expect(inspection.variant()).rejects.toMatchObject({ code: 'RUNTIME_CHANGED' })
  })

  it('binds target, owner and the frame lifetime to every call', async () => {
    const { actor, inspection } = await fixture({ variant: { available: true } }, { variant: { available: true } }, 'other')
    await inspection.variant()
    const [, payload, capture] = actor.source.request.mock.calls.find(([command]) => command === 'inspection.variant') as unknown as [string, any, { signal: AbortSignal }]
    expect(payload).toMatchObject({ target: { storyId: 'a:b', variantId: 'other' }, expectedOwner: ownerOf(actor.session, 'other') })
    expect(capture.signal.aborted).toBe(false)
  })

  it('aborts pending work and refuses new calls when its frame retires', async () => {
    const { actor, inspection, retire } = await fixture({ variant: { available: true } }, { variant: { available: true } })
    const held = deferred<unknown>()
    const reply = actor.source.request.getMockImplementation()!
    actor.source.request.mockImplementation((command, payload) => command === 'inspection.variant' ? held.promise : reply(command, payload))
    const pending = inspection.variant().catch(error => error)
    await flushPromises()
    const capture = (actor.source.request.mock.calls.find(([command]) => command === 'inspection.variant') as unknown as [string, unknown, { signal: AbortSignal }])[2]
    expect(capture.signal.aborted).toBe(false)
    retire()
    expect(inspection.signal.aborted).toBe(true)
    expect(capture.signal.aborted).toBe(true)
    expect(inspection.owner).toBeUndefined()
    await expect(inspection.variant()).rejects.toMatchObject({ code: 'RUNTIME_CHANGED' })
    held.resolve({})
    await pending
  })

  it('refuses an operation the frame does not grant without reaching the runtime', async () => {
    const { actor, inspection } = await fixture({ variant: { available: true }, pick: { available: true } }, { variant: { available: true } })
    await expect(inspection.pick({ x: 1, y: 2 })).rejects.toMatchObject({ code: 'CAPABILITY_UNAVAILABLE' })
    expect(actor.source.request.mock.calls.some(([command]) => command === 'inspection.pick')).toBe(false)
  })

  it('clears a lease through the document that drew it even after the frame retired', async () => {
    const { actor, inspection, retire } = await fixture({ highlightLease: { available: true } }, { highlightLease: { available: true } })
    const owner = ownerOf(actor.session, 'c')
    retire()
    await inspection.clearHighlight({ owner, observedAt: '2026-01-01T00:00:00Z', leaseId: 'lease-1' } as never)
    expect(actor.source.request.mock.calls.find(([command]) => command === 'inspection.highlightClear')?.[1]).toMatchObject({ leaseId: 'lease-1', target: owner.target, expectedOwner: owner })
  })

  it('exists only for a frame session that exposes inspection', async () => {
    const root = await connected('c', {}, false)
    const frame = { getSnapshot: root.session.getSnapshot, subscribe: root.session.subscribe }
    expect(createFrameInspection({ frame: { key: 'c', target: { storyId: 'a:b', variantId: 'c' } }, session: frame, source: root.session, signal: new AbortController().signal })).toBeUndefined()
  })
})
