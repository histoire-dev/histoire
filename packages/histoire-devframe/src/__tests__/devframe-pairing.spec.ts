import { randomUUID } from 'node:crypto'
import { expect, it, vi } from 'vitest'
import { attachDevframe } from '../client/attach.js'
import { createDevframeRig, createSession, owner, selection, source } from './fixtures/rig.js'

const args = { kind: 'variant', target: selection, expectedOwner: owner }

it('pairs two authenticated WebSocket peers, targets each session, and preserves caller resources', async () => {
  const { bridge, clients, connect, expectCallerResourcesSurvive } = await createDevframeRig({ principals: ['alice', 'bob'] })
  const grantA = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['inspection'] })
  const grantB = bridge.broker.createGrant({ principal: 'bob', sourceUrl: source.url, scopes: ['inspection'] })
  const denied = await connect(randomUUID(), 1000)
  const invokeDenied = denied.call as (name: string, input: unknown) => Promise<unknown>
  await expect(invokeDenied('histoire:pair', { grant: grantA.token, sourceUrl: source.url, identity: { ...owner, projectId: 'project', mountId: 'mount' }, scopes: ['inspection'], method: `histoire:attachment:${randomUUID()}` })).rejects.toThrow()
  let hold = false
  let started = () => {}
  let stopped = () => {}
  const called = new Promise<void>((resolve) => {
    started = resolve
  })
  const cancelled = new Promise<void>((resolve) => {
    stopped = resolve
  })
  const a = await attachDevframe({ session: createSession('alice draft', async (signal) => {
    if (!hold) return
    started()
    await new Promise<void>((_resolve, reject) => signal.addEventListener('abort', () => {
      stopped()
      reject(new Error('cancelled'))
    }, { once: true }))
  }), connection: clients[0], grant: grantA.token, projectId: 'project' })
  const b = await attachDevframe({ session: createSession('bob draft'), connection: clients[1], grant: grantB.token, projectId: 'project' })
  expect((await bridge.broker.call('alice', a.attachment.attachmentId, 'histoire_inspect_session', args) as any).state.draft).toBe('alice draft')
  expect((await bridge.broker.call('bob', b.attachment.attachmentId, 'histoire_inspect_session', args) as any).state.draft).toBe('bob draft')
  await expect(bridge.broker.call('bob', a.attachment.attachmentId, 'histoire_inspect_session', args)).rejects.toThrow('Session unavailable')
  hold = true
  const abort = new AbortController()
  const pending = bridge.broker.call('alice', a.attachment.attachmentId, 'histoire_inspect_session', args, abort.signal)
  const rejected = expect(pending).rejects.toThrow('Cancelled')
  await called
  abort.abort()
  await rejected
  await cancelled
  await a.dispose()
  expect(await bridge.broker.list('alice')).toEqual([])
  expect((await bridge.broker.call('bob', b.attachment.attachmentId, 'histoire_inspect_session', args) as any).state.draft).toBe('bob draft')
  await b.dispose()
  await bridge.dispose()
  await expectCallerResourcesSurvive(clients[1])
})

it('retires an invalidated attachment on the client and lets a fresh attachment replace it', async () => {
  const { bridge, clients } = await createDevframeRig()
  for (let index = 0; index < 3; index++) {
    let retired = false
    const oldGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['inspection'] })
    const oldSession = createSession('old', undefined, () => {
      retired = true
    })
    const old = await attachDevframe({ session: oldSession, connection: clients[0], grant: oldGrant.token, projectId: 'project' })
    // Lease expiry uses the same server retirement path. Observe it on the client.
    bridge.invalidate(old.attachment.attachmentId)
    await vi.waitFor(() => expect(retired).toBe(true))
    expect(bridge.getStatus().attachments).toBe(0)
    const freshGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['inspection'] })
    const fresh = await attachDevframe({ session: createSession('fresh'), connection: clients[0], grant: freshGrant.token, projectId: 'project' })
    await old.dispose()
    expect((await bridge.broker.call('alice', fresh.attachment.attachmentId, 'histoire_inspect_session', args) as any).state.draft).toBe('fresh')
    expect(bridge.getStatus().attachments).toBe(1)
    await fresh.dispose()
    expect(bridge.getStatus().attachments).toBe(0)
  }
})
