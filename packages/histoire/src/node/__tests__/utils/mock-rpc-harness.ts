import { expect, vi } from 'vitest'
import { MOCK_RPC_CORE } from '../../virtual/mock-rpc-snippet.js'
import { VITEST_MOCK_RPC_ENDPOINT } from '../../vitest-mock-rpc.js'

export interface MockRpcRequest {
  method: string
  data: any
  /** Answers this request; nothing else can observe the value. */
  respond: (status: number, payload: unknown) => void
  /** Answers with a status but a body that cannot be parsed as JSON. */
  respondUnreadable: (status: number) => void
}

export interface SnippetCore {
  createMockRpc: () => (method: string, data?: any) => Promise<any>
  createMockInterceptor: (hot: any, mockRpc: any) => {
    register: (module: any) => Promise<void>
    delete: (id: string) => Promise<void>
    invalidate: () => Promise<void>
  }
}

/** Evaluates the standalone snippet core and returns its factories. */
export function evaluateCore(): SnippetCore {
  // eslint-disable-next-line no-new-func -- the snippet ships as executable JS; running it is the point of these tests
  return new Function(`${MOCK_RPC_CORE}\nreturn { createMockRpc, createMockInterceptor }`)()
}

/** Shorthand for the RPC alone, which most specs are about. */
export function evaluateRpc() {
  return evaluateCore().createMockRpc()
}

/**
 * Fake `import.meta.hot` recording outbound messages. It deliberately has no
 * usable inbound side: anything waiting on one would deadlock behind a hot
 * update in flight, which is exactly what these runtimes must never do.
 */
export function createHot() {
  const sent: Array<{ event: string, data: any }> = []
  return {
    sent,
    send(event: string, data: any) {
      sent.push({ event, data })
    },
    on: vi.fn(),
  }
}

/**
 * Fake dev server shared by every frame. Requests are captured instead of being
 * answered, so each spec decides when and how each one is responded to.
 */
export function createServer() {
  const requests: MockRpcRequest[] = []

  const fetchStub = vi.fn(async (url: string, init: any) => {
    expect(url).toBe(VITEST_MOCK_RPC_ENDPOINT)
    const body = JSON.parse(init.body)

    return new Promise((resolveResponse, rejectResponse) => {
      init.signal?.addEventListener('abort', () => {
        rejectResponse(Object.assign(new Error('aborted'), { name: 'AbortError' }))
      })

      const respondWith = (status: number, json: () => Promise<unknown>) => {
        resolveResponse({ ok: status >= 200 && status < 300, status, json })
      }

      requests.push({
        method: body.method,
        data: body.data,
        respond: (status, payload) => respondWith(status, async () => payload),
        respondUnreadable: status => respondWith(status, () => Promise.reject(new Error('not json'))),
      })
    })
  })

  vi.stubGlobal('fetch', fetchStub)

  return {
    requests,
    fetchStub,
    /** Answers `request` with the resolver result. */
    reply(request: MockRpcRequest, result: unknown) {
      request.respond(200, { result })
    },
    /** Answers `request` with a server-side failure. */
    fail(request: MockRpcRequest, error: string) {
      request.respond(500, { error })
    },
  }
}

/**
 * Models Vite's HMR client message handling: every server → client payload is
 * run through ONE strictly serial queue (`createHMRHandler`), and an `update`
 * payload is awaited until every module it re-executes has settled.
 */
export function createSerialHmrChannel() {
  let tail = Promise.resolve()

  return {
    /** Queues one payload handler behind the ones already being handled. */
    handle(run: () => unknown) {
      const done = tail.then(run, run)
      tail = done.then(() => undefined, () => undefined)
      return done
    },
  }
}
