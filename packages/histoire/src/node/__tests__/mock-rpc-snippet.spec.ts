import { afterEach, describe, expect, it, vi } from 'vitest'
import { MOCK_RPC_SNIPPET } from '../virtual/mock-rpc-snippet.js'
import { VITEST_MOCK_RPC_METHODS } from '../vitest-mock-rpc.js'
import { flushMicrotasks } from './utils/flush.js'
import { createSerialHmrChannel, createServer, evaluateRpc } from './utils/mock-rpc-harness.js'

describe('mock RPC snippet', () => {
  it('binds generated browser RPC to nested Vite base instead of origin root', async () => {
    const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ result: 'resolved' }) }))
    vi.stubGlobal('fetch', fetch)
    vi.stubGlobal('window', { location: { href: 'https://book.example/book/__sandbox.html' } })
    const source = MOCK_RPC_SNIPPET.replaceAll('import.meta.env.BASE_URL', JSON.stringify('/book/'))
    // eslint-disable-next-line no-new-func -- execute actual generated snippet with resolved Vite constant
    const rpc = new Function(`${source}\nreturn mockRpc`)()
    expect(await rpc('resolveId', { id: './dep' })).toBe('resolved')
    expect(fetch.mock.calls[0][0]).toBe('/book/__histoire_vitest_mock_rpc')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('settles without the Vite HMR message channel being drained', async () => {
    // Regression: the RPC used to travel on Vite `custom` HMR events. Vite
    // handles every server → client payload through one serial queue and awaits
    // the full application of an `update` payload, which re-executes the story
    // module — whose `vi.mock` needs this very RPC. The reply, being an HMR
    // payload itself, queued behind the update that was waiting for it.
    // Measured against a real dev server: answered in 1 ms, processed 5000 ms
    // later, one millisecond after the RPC timeout unblocked the update.
    const server = createServer()
    const rpc = evaluateRpc()
    const hmr = createSerialHmrChannel()
    let hmrPayloadHandled = false

    // The story module re-executed by the hot update resolves its mock here;
    // nothing else may be handled on the HMR channel until that update returns,
    // so the RPC has to settle while the channel is still blocked.
    const update = hmr.handle(async () => {
      const result = await rpc(VITEST_MOCK_RPC_METHODS.resolveMock, { id: './dep', importer: '/story.vue' })
      return { result, hmrPayloadHandled }
    })
    // What the old transport needed to run to answer: a payload stuck behind
    // the update above.
    void hmr.handle(() => {
      hmrPayloadHandled = true
    })

    await flushMicrotasks()
    server.reply(server.requests[0], { resolvedUrl: '/dep.js' })

    await expect(update).resolves.toEqual({
      result: { resolvedUrl: '/dep.js' },
      hmrPayloadHandled: false,
    })
  })

  it('keeps concurrent requests from two frames apart', async () => {
    // Several mocker-enabled browsing contexts share one dev server (preview
    // iframe, controls sandbox, a second app tab…). A reply must never settle
    // another context's request — `@vitest/mocker`'s own broadcast events did,
    // silently registering a mock under another module's resolved URL.
    const server = createServer()
    const preview = evaluateRpc()
    const sandbox = evaluateRpc()

    const previewPromise = preview(VITEST_MOCK_RPC_METHODS.resolveId, { id: './preview', importer: '/a' })
    const sandboxPromise = sandbox(VITEST_MOCK_RPC_METHODS.resolveId, { id: './sandbox', importer: '/b' })
    await flushMicrotasks()

    expect(server.requests).toHaveLength(2)
    // Answer out of order: the frames must not swap resolutions.
    server.reply(server.requests[1], { id: '/sandbox.js' })
    server.reply(server.requests[0], { id: '/preview.js' })

    await expect(previewPromise).resolves.toEqual({ id: '/preview.js' })
    await expect(sandboxPromise).resolves.toEqual({ id: '/sandbox.js' })
  })

  it('posts the method with its payload and resolves with the result', async () => {
    const server = createServer()
    const rpc = evaluateRpc()

    const promise = rpc(VITEST_MOCK_RPC_METHODS.resolveMock, {
      id: './dep',
      importer: '/story.vue',
      options: { mock: 'factory' },
    })
    await flushMicrotasks()

    expect(server.fetchStub.mock.calls[0][1]).toMatchObject({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    })
    expect(server.requests[0]).toMatchObject({
      method: VITEST_MOCK_RPC_METHODS.resolveMock,
      data: { id: './dep', importer: '/story.vue', options: { mock: 'factory' } },
    })

    server.reply(server.requests[0], { mockType: 'manual', resolvedUrl: '/dep.js' })

    await expect(promise).resolves.toEqual({ mockType: 'manual', resolvedUrl: '/dep.js' })
  })

  it('rejects with the server error instead of resolving with a bogus value', async () => {
    const server = createServer()
    const rpc = evaluateRpc()

    const promise = rpc(VITEST_MOCK_RPC_METHODS.resolveId, { id: './broken' })
    await flushMicrotasks()
    server.fail(server.requests[0], 'Cannot resolve ./broken')

    await expect(promise).rejects.toThrow('Cannot resolve ./broken')
  })

  it('rejects rather than returning undefined when a success body is unreadable', async () => {
    // Resolving with `undefined` would register the mock under no URL at all.
    const server = createServer()
    const rpc = evaluateRpc()

    const promise = rpc(VITEST_MOCK_RPC_METHODS.resolveId, { id: './a' })
    await flushMicrotasks()
    server.requests[0].respondUnreadable(200)

    await expect(promise).rejects.toThrow(/malformed/)
  })

  it('aborts and rejects when no answer arrives instead of hanging forever', async () => {
    vi.useFakeTimers()
    try {
      const server = createServer()
      const rpc = evaluateRpc()

      const promise = rpc(VITEST_MOCK_RPC_METHODS.resolveId, { id: './lost' })
      // Attach the rejection handler before advancing so the rejection is never
      // unhandled.
      const assertion = expect(promise).rejects.toThrow(/timed out/i)
      await vi.advanceTimersByTimeAsync(10_000)
      await assertion

      // A request nobody will answer must also stop holding a connection.
      expect(server.fetchStub.mock.calls[0][1].signal.aborted).toBe(true)
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('serializes requests per method while letting different methods overlap', async () => {
    const server = createServer()
    const rpc = evaluateRpc()

    const first = rpc(VITEST_MOCK_RPC_METHODS.resolveId, { id: './first' })
    const second = rpc(VITEST_MOCK_RPC_METHODS.resolveId, { id: './second' })
    const invalidated = rpc(VITEST_MOCK_RPC_METHODS.invalidate, { ids: ['/a.js'] })
    await flushMicrotasks()

    expect(server.requests.map(request => request.method)).toEqual([
      VITEST_MOCK_RPC_METHODS.resolveId,
      VITEST_MOCK_RPC_METHODS.invalidate,
    ])

    server.reply(server.requests[0], { id: '/first.js' })
    server.requests[1].respond(200, {})
    await flushMicrotasks()

    expect(server.requests).toHaveLength(3)
    expect(server.requests[2].data.id).toBe('./second')
    server.reply(server.requests[2], { id: '/second.js' })

    await expect(first).resolves.toEqual({ id: '/first.js' })
    await expect(second).resolves.toEqual({ id: '/second.js' })
    await expect(invalidated).resolves.toBeUndefined()
  })
})
