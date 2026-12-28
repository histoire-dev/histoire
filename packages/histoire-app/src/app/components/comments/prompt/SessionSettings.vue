<script setup lang="ts">
import type { UiAgentConfigOptions, UiCommentAgent, UiCommentSessionOptions } from '@histoire/shared'
import type { PromptMenuItem } from './PromptMenu.vue'
import { BuiltinIcon, HstButton, useLoadingDelay } from '@histoire/controls/vue'
import { computed, ref, watch } from 'vue'
import AgentLogo from '../../agents/AgentLogo.vue'
import PromptMenu from './PromptMenu.vue'
import { pickSessionOption, sessionLabel, sessionValue } from './session-labels.js'
import { useSubmenuHover } from './submenu-hover.js'

const props = defineProps<{
  /** Usable agents offered by "Switch agent". */
  agents: readonly UiCommentAgent[]
  /** Current destination agent. */
  agentId: string
  /** Destination is bound to the conversation; it cannot be switched. */
  locked?: boolean
  /** Discovered selectors of the current agent. */
  config?: UiAgentConfigOptions
  /** Selectors are still being discovered. */
  loading?: boolean
  /** Explicit choices for this conversation. */
  options?: UiCommentSessionOptions
  /** Disables every control. */
  disabled?: boolean
}>()
const emit = defineEmits<{
  /** Explicit agent pick. */
  'choose': [id: string]
  'update:options': [value: UiCommentSessionOptions]
}>()
const loadingVisible = useLoadingDelay(() => !!props.loading && !props.config)
const menu = ref<InstanceType<typeof PromptMenu>>()
const { active, trigger, close } = useSubmenuHover(() => menu.value?.panel)
watch(() => [props.agentId, props.disabled, props.locked], close)
const agent = computed(() => props.agents.find(agent => agent.id === props.agentId))
const labels = { agent: 'Agents', model: 'Model', effort: 'Reasoning effort', mode: 'Mode' }
const fields = computed(() => (['model', 'effort', 'mode'] as const).filter(field => props.config?.[field]?.options.length))
const items = computed<PromptMenuItem[]>(() => {
  const field = active.value?.field
  if (!field) return []
  if (field === 'agent') return props.agents.map(agent => ({ id: agent.id, label: agent.name, logo: { icon: agent.icon }, checked: agent.id === props.agentId }))
  const selector = props.config?.[field]
  const current = sessionValue(selector, props.options?.[field])
  return selector?.options.map(option => ({
    id: option.value,
    label: option.group ? `${option.group} / ${option.label}` : option.label,
    checked: option.value === current,
  })) ?? []
})

/** Apply one choice and leave the parent picker open. */
function pick(value: string) {
  const field = active.value?.field
  close()
  if (field === 'agent') emit('choose', value)
  else if (field) emit('update:options', pickSessionOption(props.options, field, value))
}
</script>

<template>
  <div class="htw:flex htw:flex-col htw:gap-0.5 htw:p-1">
    <div class="htw:flex htw:items-center htw:gap-2 htw:min-w-0 htw:px-2 htw:py-1.5">
      <AgentLogo :icon="agent?.icon" :size="16" class="htw:flex-none htw:text-agent" />
      <strong class="htw:flex-1 htw:min-w-0 htw:overflow-hidden htw:text-[13px] htw:text-ellipsis htw:whitespace-nowrap">{{ agent?.name ?? agentId }}</strong>
      <HstButton v-if="!locked" color="flat" type="button" class="htw:inline-flex htw:items-center htw:gap-1 htw:py-1 htw:px-1.5 htw:text-muted htw:text-[12px]" aria-label="Switch agent" aria-haspopup="menu" :aria-expanded="active?.field === 'agent'" :disabled="disabled" v-on="trigger('agent')">
        Switch agent<BuiltinIcon icon="chevron-right" :size="12" />
      </HstButton>
    </div>
    <p v-if="loadingVisible" class="htw:m-0 htw:text-muted htw:text-[12px]" role="status">
      Loading models…
    </p>
    <HstButton v-for="field in fields" :key="field" color="flat" type="button" class="htw:flex htw:w-full htw:items-center htw:gap-2 htw:px-2 htw:py-1.5 htw:text-body htw:text-[12px] htw:aria-expanded:bg-chip" aria-haspopup="menu" :aria-expanded="active?.field === field" :disabled="disabled" v-on="trigger(field)">
      <span class="htw:shrink-0">{{ labels[field] }}</span>
      <span class="htw:ml-auto htw:truncate htw:text-muted">{{ sessionLabel(config?.[field], options?.[field]) }}</span>
      <BuiltinIcon class="htw:shrink-0 htw:text-muted" icon="chevron-right" :size="12" />
    </HstButton>
    <PromptMenu v-if="active && !disabled && items.length" :key="active.field" ref="menu" :anchor="active.anchor" :label="labels[active.field]" :items="items" @pick="pick" @close="close" />
  </div>
</template>
