import type { Context } from '../context.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { closeContext } from '../context.js'
import { deferred } from './utils/mcp/deferred.js'
import { availableDriver, probePng, setupChannelFixture } from './utils/mcp/ui-screenshot-harness.js'
import { useTempDir } from './utils/with-temp-dir.js'

const setupMocks = vi.hoisted(() => ({ driverIdentity: vi.fn(), driver: vi.fn(), launch: vi.fn() }))

vi.mock('../runtime/browser/setup/driver.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../runtime/browser/setup/driver.js')>()
  return { ...actual, resolveBrowserSetupDriverIdentity: setupMocks.driverIdentity, resolveBrowserSetupDriver: setupMocks.driver }
})

/** Build project context with finite browser setup policy. */
function context(root: string): Context {
  return { root, mode: 'dev', config: { browser: { source: 'headless-shell' } }, storyFiles: [] } as unknown as Context
}

afterEach(async () => {
  setupMocks.launch.mockReset()
  setupMocks.driverIdentity.mockReset()
  setupMocks.driver.mockReset()
})

describe('screenshot setup socket ownership', () => {
  it('cancels only disconnected explicit check while another tab completes', async () => {
    const root = await useTempDir('histoire-ui-setup-disconnect-')
    const driverStarted = deferred<void>()
    const driverResult = deferred<ReturnType<typeof availableDriver>>()
    setupMocks.driver.mockImplementation(() => {
      driverStarted.resolve()
      return driverResult.promise
    })
    const png = probePng()
    const page = { goto: vi.fn(async () => {}), screenshot: vi.fn(async () => png) }
    const browserContext = { newPage: vi.fn(async () => page), close: vi.fn(async () => {}) }
    const browser = {
      isConnected: () => true,
      on: vi.fn(),
      off: vi.fn(),
      newContext: vi.fn(async () => browserContext),
      close: vi.fn(async () => {}),
    }
    setupMocks.launch.mockResolvedValue(browser)
    const ctx = context(root)
    const value = setupChannelFixture(ctx)
    const otherClient = value.newClient()
    const receive = value.handlers.get('histoire:ui:screenshot-setup')!

    try {
      const disconnectedCheck = receive({ requestId: 'closed-tab', action: 'check' }, value.client)
      await driverStarted.promise
      const otherCheck = receive({ requestId: 'other-tab', action: 'check' }, otherClient)
      expect(value.client.socket.listenerCount('close')).toBe(1)
      expect(otherClient.socket.listenerCount('close')).toBe(1)

      value.client.disconnect()
      driverResult.resolve(availableDriver(setupMocks.launch))
      await Promise.all([disconnectedCheck, otherCheck])

      expect(value.client.send).not.toHaveBeenCalled()
      expect(otherClient.send).toHaveBeenCalledWith('histoire:ui:screenshot-setup-result', expect.objectContaining({ requestId: 'other-tab', setup: expect.objectContaining({ state: 'ready', source: 'headless-shell' }) }))
      expect(setupMocks.launch).toHaveBeenCalledOnce()
      expect(value.client.socket.listenerCount('close')).toBe(0)
      expect(otherClient.socket.listenerCount('close')).toBe(0)
    }
    finally {
      driverResult.resolve(availableDriver(setupMocks.launch))
      await value.channel.close()
      await value.execution.close()
      await closeContext(ctx)
    }
  })

  it('does not enqueue a check for a socket already closing at admission', async () => {
    const root = await useTempDir('histoire-ui-setup-closing-')
    const ctx = context(root)
    const value = setupChannelFixture(ctx)
    const enqueue = vi.spyOn(value.execution, 'enqueue')
    value.client.socket.readyState = 2

    try {
      await value.request('histoire:ui:screenshot-setup', { requestId: 'closing-tab', action: 'check' })

      expect(enqueue).not.toHaveBeenCalled()
      expect(value.client.send).not.toHaveBeenCalled()
      expect(value.client.socket.listenerCount('close')).toBe(0)
    }
    finally {
      await value.channel.close()
      await value.execution.close()
      await closeContext(ctx)
    }
  })

  it('detaches socket observer when channel cleanup cancels setup work', async () => {
    const root = await useTempDir('histoire-ui-setup-cleanup-')
    const driverStarted = deferred<void>()
    const driverResult = deferred<ReturnType<typeof availableDriver>>()
    setupMocks.driver.mockImplementation(() => {
      driverStarted.resolve()
      return driverResult.promise
    })
    const ctx = context(root)
    const value = setupChannelFixture(ctx)
    const checking = value.request('histoire:ui:screenshot-setup', { requestId: 'cleanup-check', action: 'check' })

    try {
      await driverStarted.promise
      expect(value.client.socket.listenerCount('close')).toBe(1)
      const closing = value.channel.close()
      driverResult.resolve(availableDriver(setupMocks.launch))
      await Promise.all([closing, checking])

      expect(value.client.socket.listenerCount('close')).toBe(0)
      expect(value.client.send).not.toHaveBeenCalled()
    }
    finally {
      driverResult.resolve(availableDriver(setupMocks.launch))
      await value.channel.close()
      await value.execution.close()
      await closeContext(ctx)
    }
  })
})
