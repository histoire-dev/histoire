import type { UiAgentElicitation, UiAgentElicitationResolved, UiAgentPermission } from '@histoire/shared'
import { createElicitationBroker } from '../../acp/elicitations.js'
import { createPermissionBroker } from '../../acp/permissions.js'

/** Redacts the secret the broker specs plant in agent-provided text. */
const sanitize = (text: string) => text.replace('hunter2', '[redacted]')

/** Permission broker (policy: ask everything) collecting emitted cards and resolved ids. */
export function collectingPermissionBroker() {
  const cards: UiAgentPermission[] = []
  const resolved: string[] = []
  const broker = createPermissionBroker({ root: '/project', policy: () => ({ fileEdits: 'ask', terminal: 'ask' }), emit: card => cards.push(card), resolved: id => resolved.push(id), sanitize, threadOf: () => 'thread' })
  return { broker, cards, resolved }
}

/** Elicitation broker collecting emitted cards and resolutions; only `session` maps to a thread. */
export function collectingElicitationBroker(timeoutMs?: number) {
  const cards: UiAgentElicitation[] = []
  const resolved: UiAgentElicitationResolved[] = []
  const broker = createElicitationBroker({ sanitize, emit: card => cards.push(card), resolved: item => resolved.push(item), threadOf: (_, sessionId) => sessionId === 'session' ? 'thread' : undefined, timeoutMs })
  return { broker, cards, resolved }
}
