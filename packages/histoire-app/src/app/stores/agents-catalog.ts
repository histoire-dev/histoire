import type { UiAgentConfigOptions, UiAgentRegistry, UiAgentsSnapshot } from '@histoire/shared'
import type { AgentsTransport } from './agents.js'
import { ref, shallowRef } from 'vue'

/** Browser request state is separate from bounded authoritative preference snapshots. */
export interface AgentDiscoveryState {
  /** Current request is running. */
  loading: boolean
  /** Controlled actionable failure. */
  error?: string
  /** Safe advertised selectors. */
  value?: UiAgentConfigOptions
  /** Exact settings identity that produced these choices. */
  key: string
  /** Shared model list belongs to this launch configuration. */
  launchKey: string
}

/** Scoped catalog requests ignore responses after disconnect, reconfiguration or teardown. */
export function createAgentsCatalogStore(transport: AgentsTransport | undefined, snapshot: () => UiAgentsSnapshot, connected: () => boolean) {
  const catalog = shallowRef<UiAgentRegistry>({ entries: [], status: { state: 'unavailable' } })
  const catalogLoading = ref(false)
  const catalogLoaded = ref(false)
  const discoveries = shallowRef<Record<string, AgentDiscoveryState>>({})
  /** Keep recent model-specific options across switches within this workbench. */
  const choices = new Map<string, UiAgentConfigOptions>()
  const revision = ref(0)
  let active = true
  let epoch = 0
  let registryRequest: Promise<void> | undefined
  /** Public preset/env-key fingerprint excludes logs and transient process state. */
  function launchKey(agentId: string): string {
    const state = snapshot()
    const preset = state.presets.find(item => item.id === agentId)
    return JSON.stringify([agentId, state.enabled, state.enabledIds.includes(agentId), preset?.registryId, preset?.command, preset?.args, preset?.cwd, state.agents.find(agent => agent.id === agentId)?.envKeys, revision.value])
  }
  /** Model determines available efforts. Selecting an effort never changes the catalog. */
  function discoveryKey(agentId: string): string {
    return JSON.stringify([launchKey(agentId), snapshot().presets.find(item => item.id === agentId)?.model])
  }
  /** Update one row without replacing another in-flight discovery. */
  function setDiscovery(agentId: string, value: AgentDiscoveryState): void {
    discoveries.value = { ...discoveries.value, [agentId]: value }
  }
  return {
    catalog,
    catalogLoading,
    catalogLoaded,
    discoveries,
    revision,
    discoveryKey,
    /** Registry remains browsable while all agents are disabled. */
    loadRegistry(force = false): Promise<void> {
      if (!active || !transport?.registry || registryRequest) return registryRequest ?? Promise.resolve()
      catalogLoading.value = true
      const captured = epoch
      registryRequest = transport.registry(force).then((value) => {
        if (!active || captured !== epoch) return
        catalog.value = value
        catalogLoaded.value = true
        if (force) {
          choices.clear()
          revision.value++
        }
      }).catch(() => {
        if (active && captured === epoch) {
          catalog.value = { ...catalog.value, status: { state: catalog.value.entries.length ? 'stale' : 'unavailable', error: 'Cannot load agent registry' } }
          catalogLoaded.value = true
        }
      }).finally(() => {
        registryRequest = undefined
        if (active && captured === epoch) catalogLoading.value = false
      })
      return registryRequest
    },
    /** Repeated renders reuse current choices; discovery never enables an agent. */
    async discoverAgent(agentId: string, force = false): Promise<void> {
      const state = snapshot()
      if (!active || !connected() || !transport?.configOptions || !state.enabled || !state.enabledIds.includes(agentId)) return
      const key = discoveryKey(agentId)
      const prior = discoveries.value[agentId]
      if (prior?.key === key && (prior.loading || (!force && (prior.value || prior.error)))) return
      const captured = epoch
      const identity = { key, launchKey: launchKey(agentId) }
      const cached = choices.get(key)
      if (!force && cached) {
        setDiscovery(agentId, { ...identity, loading: false, value: cached })
        return
      }
      const model = prior?.launchKey === identity.launchKey ? prior.value?.model : undefined
      const currentValue = state.presets.find(item => item.id === agentId)?.model
      const retained = model ? { agentId, model: { ...model, currentValue: currentValue ?? '' } } : undefined
      const request = { ...identity, loading: true, value: retained }
      setDiscovery(agentId, request)
      /** Ignore stale responses even if the user has switched back to the same model. */
      const current = () => active && captured === epoch && connected() && discoveries.value[agentId] === request && key === discoveryKey(agentId)
      try {
        const value = await transport.configOptions(agentId, force)
        if (!current()) return
        choices.set(key, value)
        if (choices.size > 32) choices.delete(choices.keys().next().value!)
        setDiscovery(agentId, { ...identity, loading: false, value })
      }
      catch (error) {
        if (current()) setDiscovery(agentId, { ...identity, loading: false, value: retained, error: error instanceof Error ? error.message : 'Cannot load models; check command, authentication and logs' })
      }
    },
    /** Credential updates invalidate choices without exposing credential values. */
    invalidate(): void {
      revision.value++
      choices.clear()
      discoveries.value = {}
    },
    /** Existing rows remain visible offline, while stale requests lose authority. */
    disconnect(): void {
      epoch++
      choices.clear()
      discoveries.value = {}
      catalogLoading.value = false
    },
    /** No late HTTP response can resurrect disposed workbench state. */
    close(): void {
      active = false
      epoch++
      choices.clear()
      discoveries.value = {}
      catalogLoading.value = false
    },
  }
}
