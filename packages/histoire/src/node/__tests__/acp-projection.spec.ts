import type { UiAgentCommand, UiAgentSettings, UiAgentStatus } from '@histoire/shared'
import { Buffer } from 'node:buffer'
import { describe, expect, it } from 'vitest'
import { projectAgentStatuses } from '../acp/projection.js'

describe('aCP status projection', () => {
  it('keeps settings, statuses and commands together beneath the channel budget', () => {
    const ids = Array.from({ length: 32 }, (_, index) => `agent-${index}`)
    // Near the 32KB settings validation limit.
    const settings: UiAgentSettings = {
      enabled: true,
      enabledIds: ids,
      presets: ids.map(id => ({ id, name: id, command: 'agent', args: ['x'.repeat(900)] })),
      permissions: { fileEdits: 'ask', terminal: 'ask' },
      context: { exposeMcp: true, attachScreenshot: true, includeSource: true, askEachTime: false },
    }
    const statuses = new Map<string, UiAgentStatus>(ids.map(id => [id, { id, name: id, state: 'error', enabled: true, error: 'e'.repeat(4000), logs: Array.from({ length: 30 }, () => 'l'.repeat(2000)), envKeys: [] }]))
    const list: UiAgentCommand[] = Array.from({ length: 64 }, (_, index) => ({ name: `command-${index}`, description: 'd'.repeat(120), hint: 'h'.repeat(120) }))
    const agents = projectAgentStatuses(settings, statuses, {}, text => text, new Map(ids.map(id => [id, list])))
    expect(agents.some(agent => agent.commands?.length)).toBe(true)
    expect(Buffer.byteLength(JSON.stringify({ ...settings, agents }))).toBeLessThan(60_000)

    // Identity and state are never dropped, only text and commands are trimmed.
    expect(agents.map(({ id, name, state, enabled }) => ({ id, name, state, enabled }))).toEqual(ids.map(id => ({ id, name: id, state: 'error', enabled: true })))
    // Logs keep the most recent lines; error text keeps its tail within the per-string cap.
    for (const agent of agents) {
      expect(agent.logs!.length).toBeLessThanOrEqual(30)
      expect(agent.error!.length).toBeLessThanOrEqual(2048)
    }
    // Commands are kept as a leading prefix of the original order, whole entries only.
    for (const agent of agents.filter(item => item.commands)) expect(agent.commands).toEqual(list.slice(0, agent.commands!.length))
    expect(agents.some(agent => !agent.commands)).toBe(true)
  })

  it('shows a disabled agent as such, without commands', () => {
    const settings: UiAgentSettings = {
      enabled: true,
      enabledIds: ['on'],
      presets: [{ id: 'on', name: 'On', command: 'agent' }, { id: 'off', name: 'Off', command: 'agent' }],
      permissions: { fileEdits: 'ask', terminal: 'ask' },
      context: { exposeMcp: true, attachScreenshot: true, includeSource: true, askEachTime: false },
    }
    const list: UiAgentCommand[] = [{ name: 'review', description: 'Review' }]
    const agents = projectAgentStatuses(settings, new Map(), {}, text => text, new Map([['on', list], ['off', list]]))
    expect(agents).toMatchObject([{ id: 'on', state: 'idle', enabled: true, commands: list }, { id: 'off', state: 'disabled', enabled: false }])
    expect(agents[1].commands).toBeUndefined()
  })
})
