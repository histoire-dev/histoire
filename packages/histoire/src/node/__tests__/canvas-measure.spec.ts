import type { HistoireMeasureResult } from '@histoire/shared'
import type { MeasureOwner, MeasureQuery } from '../../../../histoire-app/src/app/components/canvas/measure-controller.js'
import { MEASURE_RESULT } from '@histoire/shared'
import { describe, expect, it, vi } from 'vitest'
import { createMeasureController } from '../../../../histoire-app/src/app/components/canvas/measure-controller.js'
import { measureResult as result } from './utils/measurement.js'

/** One changing owner drives real controller, keeping reply provenance explicit. */
function fixture() {
  let owner: MeasureOwner | null = { frameId: 'frame', storyId: 'story', variantId: 'variant', documentId: 'document', source: {} as Window, origin: 'https://book.test', generation: 'revision-1' }
  const post = vi.fn((_owner: MeasureOwner, _requestId: string, _query: MeasureQuery) => true)
  const controller = createMeasureController({ getOwner: () => owner, post })
  return { controller, post,
    /** Publish predecessor retirement or another exact runtime owner. */
    setOwner(value: MeasureOwner | null) {
      owner = value
      controller.synchronize()
    },
    /** Read detached identity for replacement tests. */
    owner: () => ({ ...owner! }),
    /** Send currently requested reply unless caller tests a predecessor. */
    reply(value: HistoireMeasureResult | null = result(), overrides: Record<string, unknown> = {}, requestId = post.mock.calls.at(-1)?.[1], transport: Partial<Pick<MessageEvent, 'source' | 'origin'>> = {}) {
      controller.receive({ source: owner?.source, origin: owner?.origin, ...transport, data: { __histoire: true, type: MEASURE_RESULT, requestId, documentId: owner?.documentId, storyId: owner?.storyId, variantId: owner?.variantId, result: value, ...overrides } } as MessageEvent)
    } }
}

describe('canvas measurement lock', () => {
  it('freezes displayed measurement through movement, leave and predecessor replies, then unlocks', () => {
    const { controller, post, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.hover({ x: 70, y: 80 })
    const predecessor = post.mock.calls.at(-1)![1]
    controller.toggle({ x: 70, y: 80 })
    expect(controller.locked.value).toBe(true)
    controller.hover({ x: 90, y: 100 })
    controller.leave()
    reply(result(70), {}, predecessor)
    expect(post).toHaveBeenCalledTimes(2)
    expect(controller.result.value?.rect.x).toBe(10)
    controller.toggle({ x: 90, y: 100 })
    expect(controller.locked.value).toBe(false)
    reply(result(90))
    expect(controller.result.value?.rect.x).toBe(90)
    controller.leave()
    expect(controller.result.value).toBeNull()
  })

  it('locks click point while first response is pending, rejecting previous hover response', () => {
    const { controller, post, reply } = fixture()
    controller.hover({ x: 1, y: 2 })
    const predecessor = post.mock.calls.at(-1)![1]
    controller.toggle({ x: 30, y: 40 })
    expect(post.mock.calls.at(-1)![2]).toEqual({ x: 30, y: 40 })
    controller.leave()
    controller.hover({ x: 50, y: 60 })
    reply(result(1), {}, predecessor)
    expect(controller.result.value).toBeNull()
    reply(result(30))
    expect(controller.locked.value).toBe(true)
    expect(controller.result.value?.rect.x).toBe(30)
  })

  it('never locks empty space and clears pending click when user unlocks before response', () => {
    const { controller, reply } = fixture()
    controller.toggle({ x: 10, y: 20 })
    reply(null)
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
    controller.toggle({ x: 10, y: 20 })
    controller.toggle()
    reply()
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
  })

  it.each(['frameId', 'storyId', 'variantId', 'documentId', 'generation', 'source'] as const)('clears lock when %s changes and rejects queued predecessor', (key) => {
    const { controller, post, reply, setOwner, owner } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    const predecessor = post.mock.calls.at(-1)![1]
    setOwner({ ...owner(), [key]: key === 'source' ? {} : 'replacement' })
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
    reply(result(), {}, predecessor)
    expect(controller.result.value).toBeNull()
  })

  it('clears lock and pending replies when tool or ready preview becomes unavailable', () => {
    const { controller, reply, setOwner } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    setOwner(null)
    reply()
    controller.hover({ x: 30, y: 40 })
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
  })

  it('accepts only exact window, origin, tuple, document and newest correlation', () => {
    const { controller, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    for (const data of [{ documentId: 'old' }, { variantId: 'old' }, { storyId: 'old' }, { requestId: 'old' }, { type: 'other' }, { __histoire: false }]) reply(result(), data)
    reply(result(), {}, undefined, { source: {} as Window })
    reply(result(), {}, undefined, { origin: 'https://foreign.test' })
    reply({ ...result(), rect: { ...result().rect, right: Number.NaN } })
    expect(controller.result.value).toBeNull()
    reply()
    expect(controller.result.value?.rect.x).toBe(10)
  })

  it('never reuses detached controller correlation and ignores replies after close', () => {
    const first = fixture()
    const second = fixture()
    first.controller.hover({ x: 10, y: 20 })
    second.controller.hover({ x: 10, y: 20 })
    expect(first.post.mock.calls[0][1]).not.toBe(second.post.mock.calls[0][1])
    first.controller.close()
    first.reply()
    first.controller.toggle({ x: 10, y: 20 })
    expect(first.controller.result.value).toBeNull()
    expect(first.post).toHaveBeenCalledOnce()
  })

  it('leaves no lock or pending authority when registry cannot address preview', () => {
    const { controller, post, reply } = fixture()
    post.mockReturnValue(false)
    controller.toggle({ x: 10, y: 20 })
    reply()
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
  })

  it('inspects target only while locked and keeps it apart from locked measurement', () => {
    const { controller, post, reply } = fixture()
    controller.inspectTarget({ x: 1, y: 1 })
    expect(post).not.toHaveBeenCalled()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    controller.inspectTarget({ x: 70, y: 80 })
    reply(result(70))
    expect(controller.result.value?.rect.x).toBe(10)
    expect(controller.target.value?.rect.x).toBe(70)
    controller.clearTarget()
    expect(controller.target.value).toBeNull()
    controller.toggle()
    expect(controller.target.value).toBeNull()
  })

  it('drops pending target reply after clear and clears target with owner change', () => {
    const { controller, post, reply, setOwner, owner } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    controller.inspectTarget({ x: 70, y: 80 })
    const pending = post.mock.calls.at(-1)![1]
    controller.clearTarget()
    reply(result(70), {}, pending)
    expect(controller.target.value).toBeNull()
    controller.inspectTarget({ x: 70, y: 80 })
    reply(result(70))
    setOwner({ ...owner(), generation: 'revision-2' })
    expect(controller.target.value).toBeNull()
  })

  it('navigates locked measurement by selector and keeps lock when nothing is related', () => {
    const { controller, post, reply } = fixture()
    controller.navigate('parent')
    expect(post).not.toHaveBeenCalled()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    controller.inspectTarget({ x: 70, y: 80 })
    reply(result(70))
    controller.navigate('parent')
    expect(post.mock.calls.at(-1)![2]).toEqual({ token: 'token', relation: 'parent' })
    reply(result(0))
    expect(controller.result.value?.rect.x).toBe(0)
    expect(controller.target.value).toBeNull()
    controller.navigate('child')
    controller.navigate('parent')
    expect(post.mock.calls.at(-1)![2]).toEqual({ token: 'token', relation: 'child' })
    reply(null)
    expect(controller.locked.value).toBe(true)
    expect(controller.result.value?.rect.x).toBe(0)
  })

  it('clears locked measurement when its node vanished before navigation', () => {
    const { controller, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    controller.navigate('next')
    reply(null, { reason: 'unresolved' })
    expect(controller.locked.value).toBe(false)
    expect(controller.result.value).toBeNull()
  })

  it('climbs several ancestors at once for breadcrumb navigation', () => {
    const { controller, post, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply()
    controller.toggle()
    controller.navigate('parent', 3)
    expect(post.mock.calls.at(-1)![2]).toEqual({ token: 'token', relation: 'parent', depth: 3 })
  })

  it('rejects malformed sibling geometry and path labels', () => {
    const { controller, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply({ ...result(), siblings: [{ ...result().rect, top: Number.NaN }], index: 0 })
    reply({ ...result(), siblings: [result().rect], index: 3 })
    reply({ ...result(), path: ['x'.repeat(65)] })
    expect(controller.result.value).toBeNull()
    reply({ ...result(), siblings: [result().rect], index: 0 })
    expect(controller.result.value?.siblings).toHaveLength(1)
  })

  it('rejects results without finite border widths or corner radii', () => {
    const { controller, reply } = fixture()
    controller.hover({ x: 10, y: 20 })
    reply({ ...result(), border: { top: Number.NaN, right: 0, bottom: 0, left: 0 } })
    reply({ ...result(), radius: undefined } as unknown as HistoireMeasureResult)
    expect(controller.result.value).toBeNull()
    reply({ ...result(), border: { top: 1, right: 1, bottom: 1, left: 1 }, radius: { topLeft: 4, topRight: 4, bottomRight: 4, bottomLeft: 4 } })
    expect(controller.result.value?.border.top).toBe(1)
  })
})
