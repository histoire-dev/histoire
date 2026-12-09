import type { AcpManagerOptions } from '../../acp/types.js'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'pathe'
import { createAcpManager } from '../../acp/manager.js'
import { configTestProject } from './config-codemod.js'

/** All process tests use this controlled protocol peer, without external adapters. */
export const fakeAgentFile = fileURLToPath(new URL('../fixtures/acp/fake-agent.mjs', import.meta.url))
/** Test-owned managers close before their scratch roots are removed. */
const managers: ReturnType<typeof createAcpManager>[] = []

/** Registers a manager with shared test teardown, including no-launch preference cases. */
export function testAgentManager(options: AcpManagerOptions) {
  const manager = createAcpManager(options)
  managers.push(manager)
  return manager
}

/** Creates an enabled lazy peer with isolated user settings and configurable lifecycle. */
export async function fakeManager(scenario = 'normal', enabled = true, idleTimeoutMs?: number, extra: Partial<AcpManagerOptions> = {}) {
  const { root } = await configTestProject()
  // Short command wait keeps discovery probes of agents without commands fast.
  const manager = testAgentManager({ root, idleTimeoutMs, commandsWaitMs: 50, dataFile: join(root, 'user/agents.json'), config: { enabled, presets: [{ id: 'fake', name: 'Fake', command: process.execPath, args: [fakeAgentFile, scenario], default: true }] }, ...extra })
  return { root, manager }
}

/** Releases only managers acquired through this fixture, including failed tests. */
export async function disposeAgentManagers(): Promise<void> {
  await Promise.all(managers.splice(0).map(manager => manager.close()))
}

/** Whether a process is alive; a zombie has terminated, Linux containers may defer its external reaping. */
export async function running(pid: number): Promise<boolean> {
  try {
    process.kill(pid, 0)
    if (process.platform === 'linux') return !/^State:\s+Z/m.test(await readFile(`/proc/${pid}/status`, 'utf8'))
    return true
  }
  catch { return false }
}
