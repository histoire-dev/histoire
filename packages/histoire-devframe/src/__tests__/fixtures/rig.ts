import type { HistoireSession } from '@histoire/sdk'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { getDevframeRpcClient } from 'devframe/client'
import { initDevframe } from 'devframe/initiate'
import { afterEach, expect, vi } from 'vitest'
import { createDevframeBridge } from '../../node/devframe.js'

/** Source advertised by every rig session. */
export const source = { sourceId: 'book', epoch: 'epoch', revision: 'revision', url: 'http://book.example/', mode: 'dev' } as const
/** Story selection targeted by every rig session. */
export const selection = { storyId: 'story', variantId: 'variant' }
/** Runtime owner matching `source` and `selection`. */
export const owner = { sourceId: source.sourceId, epoch: source.epoch, revision: source.revision, runtimeId: 'runtime', target: selection }

/** Devframe RPC client as returned by the real client factory. */
export type RigClient = Awaited<ReturnType<typeof getDevframeRpcClient>>

/** Every scope a rig peer may be granted; individual tests narrow it through the grant. */
const allScopes = ['inspection', 'events', 'diagnostics', 'components', 'accessibility', 'highlight'] as const

/** Cleanup callbacks of rigs created by the running test. */
const cleanups: Array<() => Promise<void>> = []

/** Closes every rig created by the test, whatever its outcome; server, clients and globals are caller resources. */
afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) await cleanup()
  for (const key of ['__DEVFRAME_CONNECTION__', '__DEVFRAME_CONNECTION_META__', '__DEVFRAME_CONNECTION_AUTH_TOKEN__']) Reflect.deleteProperty(globalThis, key)
})

/** Minimal external SDK surface; real browser/runtime proof is separate. */
export function createSession(value: string, beforeRead: (signal: AbortSignal) => Promise<void> = async () => {}, unsubscribe: () => void = () => {}) {
  const snapshot = { source, selection, events: { items: [], droppedCount: 0 }, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, inspection: { variant: { available: true } } }
  return { get debug() {
    throw new Error('Unexpected diagnostics instrumentation')
  }, getSnapshot: () => snapshot, subscribe: () => unsubscribe, inspect: { variant: async ({ signal }: { signal: AbortSignal }) => {
    await beforeRead(signal)
    return ({ mode: 'live', owner, observedAt: '2026-10-28T12:00:00.000Z', durationMs: 1, truncated: false, inspection: 'variant', state: { draft: value }, components: [], propsAvailable: false, omittedValues: 0 })
  } } } as unknown as HistoireSession
}

/**
 * Starts a real HTTP + WebSocket devframe server around a bridge and connects one
 * authenticated client per principal; `clients[i]` belongs to `principals[i]`.
 * @param options Principals to authenticate (in client order) and an optional broker timeout.
 * @param options.principals Principals to authenticate.
 * @param options.timeoutMs Broker timeout override.
 */
export async function createDevframeRig(options: { principals?: string[], timeoutMs?: number } = {}) {
  const principalNames = options.principals ?? ['alice']
  const principals = new Map<number, string>()
  const tokens = new Map<string, string>(principalNames.map(name => [randomUUID(), name]))
  const bridge = createDevframeBridge({
    ...(options.timeoutMs ? { timeoutMs: options.timeoutMs } : {}),
    identifyPeer: peer => principals.get(peer.meta.id),
    verifyAttachment: async (_peer, identity) => ({ identity, scopes: [...allScopes] }),
    isCurrent: () => true,
    authorityVersion: () => 0,
    allowSource: url => url === source.url,
    authorize: async ({ principal, attachment }) => principal === attachment.principal,
  })
  let instance: ReturnType<typeof initDevframe> | undefined
  const clients: RigClient[] = []
  const server = createServer((request, response) => {
    if (request.url === '/health') response.end('alive')
    else instance!.nodeMiddleware(request, response)
  })
  cleanups.push(async () => {
    try {
      await bridge.dispose().catch(() => {})
    }
    finally {
      clients.forEach(client => client.close?.())
      await instance?.close()
      if (server.listening) {
        await new Promise<void>((resolve) => {
          server.close(() => resolve())
          server.closeAllConnections()
        })
      }
      vi.unstubAllGlobals()
    }
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`
  vi.stubGlobal('location', { origin, href: `${origin}/` })
  instance = initDevframe(bridge.definition, { base: '/nested/histoire/', server, distDir: false, mcp: false, register: false, origin, auth: {
    rpcFunctions: [{ name: 'anonymous:devframe:auth', type: 'action', setup: ctx => ({ handler: () => ({ isTrusted: ctx.rpc.getCurrentRpcSession()?.meta.isTrusted === true }) }) }],
    authorize: (name, session) => name.startsWith('anonymous:') || session.meta.isTrusted === true,
    onConnect(connection, session) {
      const token = new URL(connection.request?.url ?? '/', origin).searchParams.get('devframe_auth_token')
      const principal = token ? tokens.get(token) : undefined
      session.meta.isTrusted = !!principal
      if (principal) principals.set(session.meta.id, principal)
    },
    printBanner() {},
  }, onPeerDisconnect: (_connection, meta) => {
    bridge.onPeerDisconnect(meta)
    principals.delete(meta.id)
  } })
  await instance.ready

  /** Opens a client with the given auth token (unknown tokens connect untrusted). */
  async function connect(authToken: string, callTimeout = 2000) {
    const client = await getDevframeRpcClient({ baseURL: `${origin}/nested/histoire/`, authToken, webmcp: false, simpleAuth: false, otpParam: false, callTimeout })
    clients.push(client)
    return client
  }
  for (const token of tokens.keys()) await (await connect(token)).ensureTrusted()

  /** Asserts the caller-owned server and an authenticated connection outlived bridge disposal. */
  async function expectCallerResourcesSurvive(client: RigClient) {
    expect((await (client.call as (name: string) => Promise<{ isTrusted: boolean }>)('anonymous:devframe:auth')).isTrusted).toBe(true)
    expect(await (await fetch(`${origin}/health`)).text()).toBe('alive')
  }
  return { bridge, clients, connect, expectCallerResourcesSurvive }
}
