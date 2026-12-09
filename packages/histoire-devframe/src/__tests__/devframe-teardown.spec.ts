import type { HistoireSession } from '@histoire/sdk'
import { expect, it } from 'vitest'
import { attachDevframe } from '../client/attach.js'
import { createDevframeRig, owner, selection, source } from './fixtures/rig.js'

it('waits for a highlight lease returned during cancellation before attachment disposal completes', async () => {
  const { bridge, clients } = await createDevframeRig()
  const lateStarted = Promise.withResolvers<void>()
  const lateLease = Promise.withResolvers<any>()
  const clearStarted = Promise.withResolvers<void>()
  const clearGate = Promise.withResolvers<void>()
  const lateSession = {
    getSnapshot: () => ({ source, selection, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, inspection: { highlight: { available: true }, highlightLease: { available: true } } }),
    subscribe: () => () => {},
    inspect: {
      highlightLease: async () => {
        lateStarted.resolve()
        return lateLease.promise
      },
      clearHighlight: async () => {
        clearStarted.resolve()
        await clearGate.promise
        return { owner, cleared: true }
      },
    },
  } as unknown as HistoireSession
  const lateGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['highlight'] })
  const lateAttachment = await attachDevframe({ session: lateSession, connection: clients[0], grant: lateGrant.token, projectId: 'project', scopes: ['highlight'] })
  try {
    const pending = bridge.broker.call('alice', lateAttachment.attachment.attachmentId, 'histoire_highlight_element', { kind: 'highlight', target: selection, expectedOwner: owner, selector: '#target' }).catch(() => {})
    await lateStarted.promise
    lateLease.resolve({ owner, observedAt: '2026-10-28T12:00:00.000Z', leaseId: 'late' })
    let disposed = false
    const disposal = lateAttachment.dispose().then(() => {
      disposed = true
    })
    await clearStarted.promise
    await Promise.resolve()
    expect(disposed).toBe(false)
    clearGate.resolve()
    await disposal
    expect(disposed).toBe(true)
    await pending
  }
  finally {
    clearGate.resolve()
    lateLease.resolve(undefined)
    await lateAttachment.dispose()
  }
})

it('reports unconfirmed diagnostic cleanup while preserving the caller server and connection', async () => {
  const { bridge, clients, expectCallerResourcesSurvive } = await createDevframeRig({ timeoutMs: 200 })
  const diagnosticSession = {
    getSnapshot: () => ({ source, selection, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, inspection: { diagnostics: { available: true } } }),
    subscribe: () => () => {},
    debug: { subscribe: () => ({ ready: Promise.resolve(), closed: new Promise<void>(() => {}), unsubscribe: async () => { throw new Error('secret from runtime') } }) },
    inspect: {},
  } as unknown as HistoireSession
  const grant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['diagnostics'] })
  const attachment = await attachDevframe({ session: diagnosticSession, connection: clients[0], grant: grant.token, projectId: 'project', scopes: ['diagnostics'] })
  const failure = await bridge.dispose().catch(error => error)
  expect(failure.message).toBe('Attachment retirement incomplete')
  await expect(attachment.dispose()).rejects.toThrow('Attachment cleanup incomplete')
  await expectCallerResourcesSurvive(clients[0])
})
