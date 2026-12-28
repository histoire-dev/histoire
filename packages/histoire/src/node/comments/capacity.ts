import type { UiCommentMessage } from '@histoire/shared'
import type { CommentAgentReply } from './store.js'
import { COMMENT_DECISION_LIMIT, COMMENT_DECISION_PLAN_CHARS, COMMENT_PLAN_LIMIT, COMMENT_STEP_LIMIT } from './limits.js'
import { validateCommentMessage } from './validate.js'

/** Successful execution and persistence failure stay separate in caller-visible recovery. */
export class CommentReplyStorageError extends Error {
  /** Never describe a completed agent request as failed. */
  constructor(cause?: unknown) {
    super('Agent completed, but its comment reply could not be stored. Existing history is preserved.', { cause })
    this.name = 'CommentReplyStorageError'
  }
}

/** Visible note ending plan text shortened for persistence. */
const PLAN_TRUNCATED = '\n\n[Plan truncated to fit comment capacity.]'

/**
 * Plan text within `limit` characters, marking any cut.
 * @param plan Plan markdown.
 * @param limit Maximum length, note included.
 */
function clipPlan(plan: string, limit: number): string {
  return plan.length <= limit ? plan : `${plan.slice(0, limit - PLAN_TRUNCATED.length).replace(/[\uD800-\uDBFF]$/, '')}${PLAN_TRUNCATED}`
}

/** Keep success text and useful change metadata; every omission is explicit in the reply. */
export function boundedCommentAgentReply(result: CommentAgentReply, agentId: string): UiCommentMessage {
  // An agent ending its turn after "Keep planning" has nothing to say; name what happened.
  const empty = result.decisions?.at(-1)?.outcome === 'kept-planning' ? 'Kept planning.' : 'Agent completed without a text reply.'
  const raw = result.text.trim() ? result.text : empty
  const normalized = raw.replaceAll('\0', '')
  const text = normalized.trim() ? normalized : empty
  const at = new Date().toISOString()
  const changes: NonNullable<UiCommentMessage['changes']> = []
  let omitted = 0
  for (const change of result.changes ?? []) {
    try {
      const value = validateCommentMessage({ author: 'agent', body: 'Completed', at, changes: [change] }).changes![0]
      if (changes.length < 32) changes.push(value)
      else omitted++
    }
    catch { omitted++ }
  }
  // Steps are display-only; keep the most recent ones and shorten titles for persistence.
  const steps = (result.steps ?? []).slice(-COMMENT_STEP_LIMIT).map(step => ({ ...step, title: step.title.slice(0, 120) }))
  const plan = result.plan?.length ? result.plan.slice(0, COMMENT_PLAN_LIMIT) : undefined
  const decisions = result.decisions?.slice(-COMMENT_DECISION_LIMIT).map(item => ({ outcome: item.outcome, plan: clipPlan(item.plan.replaceAll('\0', ''), COMMENT_DECISION_PLAN_CHARS) }))
  const notes = [
    ...(omitted ? [`[Omitted ${omitted} reported file changes.]`] : []),
    ...(raw !== text ? ['[Removed unsupported text characters.]'] : []),
  ]
  return validateCommentMessage({
    author: 'agent',
    agentId,
    at,
    body: [text, ...notes].join('\n\n'),
    ...(changes.length ? { changes } : {}),
    ...(steps.length ? { steps } : {}),
    ...(plan ? { plan } : {}),
    ...(decisions?.length ? { decisions } : {}),
  })
}
