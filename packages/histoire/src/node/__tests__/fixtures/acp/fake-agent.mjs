import { appendFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

/** Test-only ACP peer implements protocol messages, never edits files. */
const lines = createInterface({ input: process.stdin })
/** Scenario selected by each isolated subprocess test. */
const scenario = process.argv[2] ?? 'normal'
// Delayed termination exposes admission races while the captured adapter retires.
if (scenario === 'delayed-stop') {
  appendFileSync('launches.txt', `${process.pid}\n`)
  process.on('SIGTERM', () => setTimeout(() => process.exit(0), 300))
}
if (scenario === 'rotation-secret') {
  process.on('SIGTERM', () => {
    process.stderr.write(`shutdown ${process.env.AGENT_TOKEN ?? ''}\n`)
    setTimeout(() => process.exit(0), 10)
  })
}
/** Configuration scenarios record real wire order for discovery/prompt assertions. */
const configurationScenario = ['config-options', 'delayed-config', 'config-secrets'].includes(scenario)
if (configurationScenario) appendFileSync('launches.txt', `${process.pid}\n`)
/** Each independent session has its own accepted model and effort. */
const configurations = new Map()
/** Advertise effort choices dependent on accepted model. */
function configOptions(state) {
  return [
    { id: 'model-selector', name: 'Model', category: 'model', type: 'select', currentValue: state.model, options: [{ group: 'models', name: 'Models', options: [{ value: 'small', name: scenario === 'config-secrets' ? `Small ${process.env.AGENT_TOKEN}` : 'Small' }, { value: 'large', name: 'Large' }] }] },
    { id: 'reasoning-selector', name: 'Effort', category: 'thought_level', type: 'select', currentValue: state.effort, options: state.model === 'large' ? [{ value: 'quick', name: 'Quick' }, { value: 'deep', name: 'Deep' }] : [{ value: 'quick', name: 'Quick' }] },
  ]
}

/** Session counter proves comment-thread session reuse. */
let sessions = 0
/** Prompt currently waiting for a permission reply or cancellation. */
let pending
/** Capabilities the client advertised during initialize. */
let clientCapabilities = {}

/** Writes one ACP JSON-RPC envelope to the SDK transport. */
function send(value) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...value })}\n`)
}

/** Returns a response correlated to the client's request. */
function result(id, value) {
  send({ id, result: value })
}

/** Emits a protocol-valid reply chunk for the selected session. */
function update(sessionId, text) {
  send({ method: 'session/update', params: { sessionId, update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text } } } })
}

lines.on('line', (line) => {
  const message = JSON.parse(line)
  if (configurationScenario && message.method) appendFileSync('protocol.txt', `${message.method}\n`)
  if (message.method === 'initialize') {
    if (scenario === 'pending-initialize') {
      process.stderr.write('Waiting for setup\n')
      return
    }
    clientCapabilities = message.params.clientCapabilities ?? {}
    result(message.id, { protocolVersion: scenario === 'mismatch' ? 999 : message.params.protocolVersion, agentCapabilities: { mcpCapabilities: { http: true } }, authMethods: [], agentInfo: { name: 'fixture', version: '1.0.0' } })
  }
  else if (message.method === 'session/new') {
    const sessionId = `session-${++sessions}`
    const state = { model: 'small', effort: 'quick' }
    configurations.set(sessionId, state)
    const response = { sessionId, ...(configurationScenario ? { configOptions: configOptions(state) } : {}) }
    if (scenario === 'delayed-config') setTimeout(() => result(message.id, response), 300)
    else result(message.id, response)
    if (scenario === 'config-options') send({ method: 'session/update', params: { sessionId, update: { sessionUpdate: 'available_commands_update', availableCommands: [{ name: 'review', description: 'Review changes', input: { hint: 'files' } }] } } })
  }
  else if (message.method === 'session/set_config_option') {
    const state = configurations.get(message.params.sessionId)
    if (message.params.configId === 'model-selector' && ['small', 'large'].includes(message.params.value)) {
      state.model = message.params.value
    }
    else if (message.params.configId === 'reasoning-selector' && (message.params.value === 'quick' || (state.model === 'large' && message.params.value === 'deep'))) {
      state.effort = message.params.value
    }
    else {
      send({ id: message.id, error: { code: -32602, message: 'Invalid configuration' } })
      return
    }
    result(message.id, { configOptions: configOptions(state) })
  }
  else if (message.method === 'session/prompt') {
    if (configurationScenario) {
      const state = configurations.get(message.params.sessionId)
      update(message.params.sessionId, `model=${state.model} effort=${state.effort}`)
      result(message.id, { stopReason: 'end_turn' })
      return
    }
    if (scenario === 'crash') {
      process.stderr.write(`fixture crash ${process.env.AGENT_TOKEN ?? ''}\n`)
      process.exit(2)
    }
    if (scenario === 'plan') {
      const sessionId = message.params.sessionId
      const plan = entries => send({ method: 'session/update', params: { sessionId, update: { sessionUpdate: 'plan', entries } } })
      plan([{ content: 'Read story', priority: 'high', status: 'in_progress' }, { content: 'Add prop', priority: 'medium', status: 'pending' }])
      plan([{ content: 'Read story', priority: 'high', status: 'completed' }, { content: 'Add prop', priority: 'medium', status: 'in_progress' }])
      update(sessionId, 'planned')
      result(message.id, { stopReason: 'end_turn' })
      return
    }
    if (scenario.startsWith('elicit-')) {
      pending = message
      const sessionId = message.params.sessionId
      if (!clientCapabilities.elicitation?.form || !clientCapabilities.elicitation?.url) {
        update(sessionId, 'no-capability')
        result(message.id, { stopReason: 'end_turn' })
        pending = undefined
        return
      }
      const params = scenario === 'elicit-url'
        ? { sessionId, mode: 'url', message: 'Sign in', url: 'https://auth.example.com/login?state=1', elicitationId: 'oauth-1' }
        : { sessionId, mode: 'form', message: `Pick a color ${process.env.AGENT_TOKEN ?? ''}`, requestedSchema: { type: 'object', properties: { color: { type: 'string', title: 'Color', oneOf: [{ const: 'red', title: 'Red' }, { const: 'blue', title: 'Blue' }] }, note: { type: 'string', title: 'Other' } }, required: ['color'] } }
      send({ id: 'elicitation', method: 'elicitation/create', params })
      if (scenario === 'elicit-url') setTimeout(() => send({ method: 'elicitation/complete', params: { elicitationId: 'oauth-1' } }), 50)
      if (scenario === 'elicit-cancel') setTimeout(() => send({ method: '$/cancel_request', params: { requestId: 'elicitation' } }), 50)
      return
    }
    if (scenario === 'exit-plan') {
      pending = message
      send({ id: 'permission', method: 'session/request_permission', params: {
        sessionId: message.params.sessionId,
        toolCall: { toolCallId: 'exit', title: 'Ready to code?', kind: 'switch_mode', content: [{ type: 'content', content: { type: 'text', text: '# Plan\n\n1. Add prop' } }] },
        options: [{ optionId: 'exit-plan-auto', name: 'Yes, and use auto mode', kind: 'allow_always' }, { optionId: 'exit-plan-accept-edits', name: 'Yes, auto-accept edits', kind: 'allow_always' }, { optionId: 'exit-plan-default', name: 'Yes, manually approve edits', kind: 'allow_once' }, { optionId: 'reject', name: 'No, keep planning', kind: 'reject_once' }],
      } })
      return
    }
    if (scenario === 'permission' || scenario === 'public-secrets') {
      pending = message
      const token = scenario === 'public-secrets' ? process.env.AGENT_TOKEN ?? '' : ''
      send({ id: 'permission', method: 'session/request_permission', params: {
        sessionId: message.params.sessionId,
        toolCall: { toolCallId: 'edit', title: `Edit fixture file ${token}`, kind: 'edit', locations: [{ path: `${process.cwd()}/${token || 'outside'}.ts` }] },
        options: [{ optionId: 'once', name: 'Allow once', kind: 'allow_once' }, { optionId: 'always', name: 'Allow session', kind: 'allow_always' }, { optionId: 'deny', name: 'Deny', kind: 'reject_once' }],
      } })
    }
    else {
      process.stderr.write(`fixture log ${process.env.AGENT_TOKEN ?? ''}\n`)
      if (scenario === 'diff') {
        const content = [{ type: 'diff', path: `${process.cwd()}/src/button.ts`, oldText: 'first\nold\nkeep\nlast\n', newText: 'first\nnew\nkeep\nextra\nlast\n' }]
        send({ method: 'session/update', params: { sessionId: message.params.sessionId, update: { sessionUpdate: 'tool_call', toolCallId: 'edit', title: 'Edit button', kind: 'edit', status: 'pending', content } } })
        send({ method: 'session/update', params: { sessionId: message.params.sessionId, update: { sessionUpdate: 'tool_call_update', toolCallId: 'edit', status: 'completed', content } } })
        for (const [toolCallId, status, path] of [['pending', 'pending', 'src/pending.ts'], ['failed', 'failed', 'src/failed.ts'], ['outside', 'completed', '../outside.ts']]) {
          send({ method: 'session/update', params: { sessionId: message.params.sessionId, update: { sessionUpdate: 'tool_call', toolCallId, title: toolCallId, kind: 'edit', status, content: [{ type: 'diff', path: `${process.cwd()}/${path}`, oldText: null, newText: 'new\n' }] } } })
        }
      }
      if (scenario === 'split-secret') {
        const token = process.env.AGENT_TOKEN ?? ''
        update(message.params.sessionId, `before ${token.slice(0, 5)}`)
        update(message.params.sessionId, `${token.slice(5)} after`)
      }
      else if (scenario === 'compaction' && clientCapabilities.session?.compaction) {
        for (const status of ['in_progress', 'completed']) {
          const update = { sessionUpdate: 'compaction_update', compactionId: 'one', status, summary: [{ type: 'text', text: 'private' }] }
          send({ method: 'session/update', params: { sessionId: message.params.sessionId, update } })
        }
        update(message.params.sessionId, 'Done')
      }
      else if (scenario === 'context') {
        update(message.params.sessionId, message.params.prompt[0].text)
      }
      else if (scenario === 'blocks') {
        // Names of the file blocks the client sent with this prompt.
        update(message.params.sessionId, message.params.prompt.slice(1).map(block => block.name).join(','))
      }
      else {
        update(message.params.sessionId, 'Hello ')
        update(message.params.sessionId, `from ${message.params.sessionId} ${process.env.AGENT_TOKEN ?? ''}`)
      }
      result(message.id, { stopReason: 'end_turn' })
    }
  }
  else if (message.id === 'permission' && pending) {
    const token = scenario === 'public-secrets' ? process.env.AGENT_TOKEN ?? '' : ''
    update(pending.params.sessionId, token || (message.result.outcome.outcome === 'selected' ? message.result.outcome.optionId : 'cancelled'))
    // Like Claude Code, rejecting a plan exit interrupts the turn.
    result(pending.id, { stopReason: scenario === 'exit-plan' && message.result.outcome.optionId === 'reject' ? 'cancelled' : 'end_turn' })
    if (scenario === 'public-secrets') {
      process.stderr.write(`fixture failure ${token}\n`)
      setTimeout(() => process.exit(2), 10)
    }
    pending = undefined
  }
  else if (message.id === 'elicitation' && pending) {
    update(pending.params.sessionId, JSON.stringify(message.result ?? { error: message.error?.code }))
    result(pending.id, { stopReason: 'end_turn' })
    pending = undefined
  }
  else if (message.method === 'session/cancel' && pending) {
    result(pending.id, { stopReason: 'cancelled' })
    pending = undefined
  }
})
