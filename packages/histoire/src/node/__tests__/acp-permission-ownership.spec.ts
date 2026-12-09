import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'pathe'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPermissionBroker } from '../acp/permissions.js'
import { configTestProject, disposeConfigProjects } from './utils/config-codemod.js'

afterEach(disposeConfigProjects)

/** Creates a project with `src/button.ts` and a broker applying the `allow-src` edit policy. */
async function srcBroker(emit: (card: unknown) => void = () => {}) {
  const { root } = await configTestProject()
  await mkdir(join(root, 'src'))
  await writeFile(join(root, 'src/button.ts'), '')
  const broker = createPermissionBroker({ root, policy: () => ({ fileEdits: 'allow-src', terminal: 'never' }), emit, sanitize: value => value })
  /** Asks to edit `file` as agent B in session B. */
  const edit = (file: string) => broker.request('B', { sessionId: 'session-B', toolCall: { toolCallId: 'edit', kind: 'edit', locations: [{ path: file }] }, options: [{ optionId: 'once', name: 'Allow', kind: 'allow_once' }] })
  return { root, broker, edit }
}

describe('aCP permission ownership', () => {
  it.each([
    ['other-agent', 'selected', (b: ReturnType<typeof createPermissionBroker>) => b.settle('A', 'session-A')],
    ['other-session', 'selected', (b: ReturnType<typeof createPermissionBroker>) => b.settle('B', 'session-A')],
    ['same-session', 'cancelled', (b: ReturnType<typeof createPermissionBroker>) => b.settle('B', 'session-B')],
    ['global', 'cancelled', (b: ReturnType<typeof createPermissionBroker>) => b.cancel()],
  ] as const)('scopes asynchronous allow-src cancellation to %s', async (_scope, expected, cancel) => {
    const { root, broker, edit } = await srcBroker()
    try {
      const request = edit(join(root, 'src/button.ts'))
      cancel(broker)
      expect((await request).outcome.outcome).toBe(expected)
    }
    finally { broker.close() }
  })

  it('does not auto-allow an edit outside src: it waits for a card until cancelled', async () => {
    const emit = vi.fn()
    const { root, broker, edit } = await srcBroker(emit)
    try {
      const request = edit(join(root, 'outside.ts'))
      await vi.waitFor(() => expect(emit).toHaveBeenCalledWith(expect.objectContaining({ agentId: 'B', kind: 'file-edit' })))
      broker.cancel()
      expect((await request).outcome.outcome).toBe('cancelled')
    }
    finally { broker.close() }
  })
})
