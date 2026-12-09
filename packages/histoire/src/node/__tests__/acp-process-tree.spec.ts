import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { launchAgentProcess } from '../acp/agent-process.js'
import { running } from './utils/acp.js'

describe('owned ACP process descendants', () => {
  it.skipIf(process.platform === 'win32').each(['independent', 'inherited'])('stops %s worker pipes after direct adapter exits', async (mode) => {
    const file = fileURLToPath(new URL('./fixtures/acp/worker-tree.mjs', import.meta.url))
    const owned = launchAgentProcess({ id: 'fake', name: 'Fake', command: process.execPath, args: [file, mode] }, process.cwd(), {})
    let worker = 0
    try {
      worker = await new Promise<number>((resolve, reject) => {
        owned.child.stdout.once('data', value => resolve(Number(value.toString().trim())))
        owned.child.once('error', reject)
      })
      expect(await running(worker)).toBe(true)
      const stop = owned.stop()
      // Stop resolves once the whole tree is gone; the test timeout bounds a hang.
      await stop
      await expect.poll(() => running(worker), { timeout: 10_000 }).toBe(false)
      await owned.exited
      expect(owned.stop()).toBe(stop)
    }
    finally {
      if (worker && await running(worker)) process.kill(worker, 'SIGKILL')
      await owned.stop()
    }
  })
})
