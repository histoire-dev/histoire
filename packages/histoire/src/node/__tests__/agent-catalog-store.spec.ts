import type { UiAgentRegistry, UiAgentsSnapshot } from '@histoire/shared'
import { describe, expect, it } from 'vitest'
import { createAgentsStore } from '../../../../histoire-app/src/app/stores/agents.js'
import { agentCatalogRows } from '../../../../histoire-app/src/app/util/agent-catalog-rows.js'

/** Custom launch bound to a registry entry must survive remote discovery unchanged. */
const settings: UiAgentsSnapshot = { enabled: true, enabledIds: ['claude'], presets: [{ id: 'claude', registryId: 'claude-acp', name: 'My Claude', command: '/custom/claude', default: true, model: 'model-a', effort: 'deep' }], agents: [], permissions: { fileEdits: 'never', terminal: 'ask' }, context: { exposeMcp: true, attachScreenshot: true, includeSource: true, askEachTime: false } }
/** Catalog exceeds configured preset limit and includes the configured registry identity. */
const registry: UiAgentRegistry = { status: { state: 'fresh' }, entries: [{ id: 'claude-acp', name: 'Claude', available: true, command: 'npx', args: ['--yes', 'claude@1'] }, ...Array.from({ length: 40 }, (_, index) => ({ id: `agent-${index}`, name: `Agent ${index}`, available: true, command: 'uvx', args: ['agent'] }))] }

/** Browser store executes real catalog/ownership logic with remote transport boundary. */
function storeWith(configOptions: NonNullable<Parameters<typeof createAgentsStore>[0]>['configOptions']) {
  const store = createAgentsStore({ send: () => true, snapshot: () => () => {}, permission: () => () => {}, resolved: () => () => {}, disconnect: () => () => {}, environment: async () => {}, registry: async () => registry, configOptions })
  store.state.value = structuredClone(settings)
  store.connected.value = true
  return store
}

describe('full catalog and scoped browser discovery', () => {
  it('deduplicates registry IDs, preserves custom default and searches all entries without configuring them', async () => {
    const store = storeWith(async agentId => ({ agentId }))
    try {
      await store.loadRegistry()
      expect(agentCatalogRows(store.state.value, store.catalog.value.entries)).toHaveLength(41)
      expect(agentCatalogRows(store.state.value, store.catalog.value.entries)[0]).toMatchObject({ id: 'claude', name: 'My Claude' })
      expect(agentCatalogRows(store.state.value, store.catalog.value.entries, 'agent-39').map(row => row.id)).toEqual(['agent-39'])
      expect(store.state.value).toEqual(settings)
    }
    finally {
      store.close()
    }
  })

  it('reuses models on effort changes and keeps them available while fetching another model’s effort choices', async () => {
    const model = { configId: 'model', currentValue: 'model-a', options: [{ value: 'model-a', label: 'A' }, { value: 'model-b', label: 'B' }] }
    const effort = { configId: 'effort', currentValue: 'quick', options: [{ value: 'quick', label: 'Quick' }, { value: 'deep', label: 'Deep' }] }
    const store = storeWith(async (agentId) => {
      const currentValue = store.state.value.presets[0].model!
      return { agentId, model: { ...model, currentValue }, effort: currentValue === 'model-a' ? effort : undefined }
    })
    try {
      await store.discoverAgent('claude')
      store.state.value = { ...settings, presets: [{ ...settings.presets[0], effort: 'quick' }] }
      const update = store.discoverAgent('claude')
      expect(store.discoveries.value.claude).toMatchObject({ loading: false, value: { model, effort } })
      await update
      store.state.value = { ...settings, presets: [{ ...settings.presets[0], model: 'model-b', effort: undefined }] }
      const next = store.discoverAgent('claude')
      expect(store.discoveries.value.claude.value?.model?.options).toEqual(model.options)
      expect(store.discoveries.value.claude.value?.effort).toBeUndefined()
      await next
      expect(store.discoveries.value.claude.value?.model?.currentValue).toBe('model-b')
      store.state.value = structuredClone(settings)
      const back = store.discoverAgent('claude')
      expect(store.discoveries.value.claude).toMatchObject({ loading: false, value: { model, effort } })
      await back
    }
    finally {
      store.close()
    }
  })

  it('keeps choices separate for two accounts using the same adapter and model', async () => {
    const store = storeWith(async agentId => ({ agentId, commands: [{ name: agentId, description: 'Account command' }] }))
    try {
      const work = { ...settings.presets[0], id: 'work', name: 'Work', default: false }
      store.state.value = { ...settings, enabledIds: ['claude', 'work'], presets: [...settings.presets, work] }
      await store.discoverAgent('claude')
      await store.discoverAgent('work')
      expect(store.discoveries.value.work.value?.commands?.map(command => command.name)).toEqual(['work'])
    }
    finally {
      store.close()
    }
  })

  it('drops held discovery after reconfiguration, disconnect and actual store teardown', async () => {
    let finish: (value: { agentId: string }) => void = () => {}
    const store = storeWith(() => new Promise((resolve) => {
      finish = resolve
    }))
    const probe = store.discoverAgent('claude')
    store.state.value = { ...store.state.value, enabledIds: [] }
    finish({ agentId: 'claude' })
    await probe
    expect(store.discoveries.value.claude.value).toBeUndefined()
    store.state.value = structuredClone(settings)
    const next = store.discoverAgent('claude', true)
    store.close()
    finish({ agentId: 'claude' })
    await next
    expect(store.discoveries.value).toEqual({})
  })
})
