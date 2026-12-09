import { describe, expect, it } from 'vitest'
import { VITEST_MOCK_INTERCEPTOR_EVENTS, VITEST_MOCK_RPC_BARRIER_EVENT, VITEST_MOCK_RPC_METHODS } from '../vitest-mock-rpc.js'
import { flushMicrotasks } from './utils/flush.js'
import { createHot, createServer, evaluateCore } from './utils/mock-rpc-harness.js'

describe('mock RPC interceptor', () => {
  it('acknowledges an interceptor registration over HTTP, not over the HMR channel', async () => {
    // Same deadlock, second offender: `@vitest/mocker`'s own
    // ModuleMockerServerInterceptor waits for a `<event>:result` HMR payload,
    // so registering a mock during a hot update also burned the full 5 s.
    // Sending stays on the HMR channel (outbound is never queued); only the
    // wait moves to HTTP, and the barrier is what makes that wait meaningful.
    const server = createServer()
    const core = evaluateCore()
    const hot = createHot()
    const interceptor = core.createMockInterceptor(hot, core.createMockRpc())

    const registered = interceptor.register({ toJSON: () => ({ type: 'automock', url: '/dep.js' }) })
    await flushMicrotasks()

    expect(hot.on).not.toHaveBeenCalled()
    // Order is the whole correctness argument: Vite dispatches one socket's
    // messages in order, so the barrier proves the registration was applied.
    expect(hot.sent).toEqual([
      { event: VITEST_MOCK_INTERCEPTOR_EVENTS.register, data: { type: 'automock', url: '/dep.js' } },
      { event: VITEST_MOCK_RPC_BARRIER_EVENT, data: { barrierId: expect.any(String) } },
    ])
    expect(server.requests[0]).toMatchObject({
      method: VITEST_MOCK_RPC_METHODS.awaitBarrier,
      data: { barrierId: hot.sent[1].data.barrierId },
    })

    let settled = false
    void registered.then(() => {
      settled = true
    })
    await flushMicrotasks()
    // Nothing may proceed before the server confirmed the registration.
    expect(settled).toBe(false)

    server.reply(server.requests[0], undefined)
    await expect(registered).resolves.toBeUndefined()
  })

  it('routes every interceptor mutation through its own barrier', async () => {
    const server = createServer()
    const core = evaluateCore()
    const hot = createHot()
    const interceptor = core.createMockInterceptor(hot, core.createMockRpc())

    void interceptor.delete('/dep.js')
    await flushMicrotasks()
    server.reply(server.requests[0], undefined)
    await flushMicrotasks()
    void interceptor.invalidate()
    await flushMicrotasks()

    expect(hot.sent.map(message => message.event)).toEqual([
      VITEST_MOCK_INTERCEPTOR_EVENTS.delete,
      VITEST_MOCK_RPC_BARRIER_EVENT,
      VITEST_MOCK_INTERCEPTOR_EVENTS.invalidate,
      VITEST_MOCK_RPC_BARRIER_EVENT,
    ])
    expect(hot.sent[0].data).toBe('/dep.js')
    // Barrier ids must be distinct, otherwise one mutation's acknowledgement
    // would release another's.
    expect(hot.sent[1].data.barrierId).not.toBe(hot.sent[3].data.barrierId)
  })
})
