<script setup lang="ts">
import type { UiCommentMessage } from '@histoire/shared'
import { BuiltinIcon } from '@histoire/controls/vue'
import { computed } from 'vue'
import AgentLogo from '../../agents/AgentLogo.vue'
import { commentAge } from '../presentation.js'
import AttachmentStrip from '../prompt/AttachmentStrip.vue'
import { groupActivityPhases } from './activity-phases.js'
import AgentActivityPhase from './AgentActivityPhase.vue'
import AgentMarkdown from './AgentMarkdown.vue'
import AgentPlan from './AgentPlan.vue'
import AgentPlanDecision from './AgentPlanDecision.vue'

const props = defineProps<{
  /** Message origin. */
  author: UiCommentMessage['author']
  /** Display name. */
  name: string
  /** Agent registry logo URL. */
  icon?: string
  /** UTC message time; omitted while streaming. */
  at?: string
  /** Plain user text or agent markdown. */
  body: string
  /** Agent steps preceding the reply text. */
  steps?: UiCommentMessage['steps']
  /** Last plan the agent reported for this reply. */
  plan?: UiCommentMessage['plan']
  /** Plan approval answers given during this reply. */
  decisions?: UiCommentMessage['decisions']
  /** Agent-reported file edits. */
  changes?: UiCommentMessage['changes']
  /** Agent request failure notice. */
  failed?: boolean
  /** Reply is still being produced. */
  streaming?: boolean
  /** Files attached to a user message. */
  attachments?: UiCommentMessage['attachments']
}>()
const phases = computed(() => groupActivityPhases(props.steps ?? []))
</script>

<template>
  <article class="htw:min-w-0 htw:mb-3.5 htw:last:mb-0" :data-author="author">
    <header class="htw:flex htw:items-center htw:gap-1.5 htw:mb-1">
      <AgentLogo v-if="author === 'agent'" class="htw:flex-none htw:text-agent" :icon="icon" :size="14" />
      <BuiltinIcon v-else class="htw:flex-none htw:text-muted" icon="user-avatar" :size="14" />
      <strong class="htw:min-w-0 htw:truncate htw:text-[12px]">{{ name }}</strong>
      <time v-if="at" :datetime="at" :title="at" class="htw:flex-none htw:ml-auto htw:text-muted htw:text-[11px]">{{ commentAge(at) }}</time>
    </header>
    <AgentPlan v-if="plan?.length" :entries="plan" :live="streaming" />
    <div v-if="phases.length" class="htw:grid htw:[grid-template-columns:minmax(0,_1fr)] htw:gap-0.25 htw:mb-1.5">
      <AgentActivityPhase v-for="phase in phases" :key="phase.id" :phase="phase" />
    </div>
    <AgentPlanDecision v-for="(decision, index) in decisions" :key="index" :decision="decision" />
    <p v-if="failed" class="failed htw:m-0 htw:text-[12px] htw:leading-[1.6] htw:whitespace-pre-wrap htw:wrap-anywhere htw:flex htw:items-center htw:gap-1.5 htw:text-danger-text" role="alert">
      <BuiltinIcon icon="error-filled" :size="14" />{{ body }}
    </p>
    <AgentMarkdown v-else-if="author === 'agent' && body" :text="body" :streaming="streaming" />
    <p v-else-if="body" class="plain htw:m-0 htw:text-[12px] htw:leading-[1.6] htw:text-body htw:whitespace-pre-wrap htw:wrap-anywhere">
      {{ body }}
    </p>
    <AttachmentStrip v-if="attachments?.length" class="attachments htw:mt-1.5" :attachments="attachments" linked />
    <div v-if="changes?.length" class="htw:mt-1.5 htw:grid htw:gap-1 htw:rounded-control htw:bg-chip htw:px-2 htw:py-1.5">
      <code v-for="change in changes" :key="change.file" class="htw:flex htw:min-w-0 htw:items-center htw:gap-1.5 htw:text-[10px]">
        <BuiltinIcon class="htw:flex-none htw:text-muted" icon="code" :size="13" />
        <span class="htw:min-w-0 htw:flex-1 htw:wrap-anywhere">{{ change.file }}</span>
        <span class="htw:flex-none htw:whitespace-nowrap htw:tabular-nums"><span class="added htw:text-accent-link">+{{ change.added }}</span> <span class="removed htw:text-danger-text">-{{ change.removed }}</span></span>
      </code>
    </div>
    <slot />
  </article>
</template>
