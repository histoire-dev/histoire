<script setup lang="ts">
import type { FrameScopedContext } from '@histoire/plugin-kit'
import type { InspectionPick } from './picker.js'
import { HstButton, HstPulsatingDisc, useLoadingDelay } from '@histoire/controls/vue'
import { WorkbenchEmptyState, WorkbenchErrorState, WorkbenchLoadingState, WorkbenchPaneHeader, WorkbenchPanelAction } from '@histoire/plugin-kit/vue'
import { sameInspectionOwner } from '@histoire/protocol'
import { ref, toRef, watch } from 'vue'
import InspectionAccessibility from './InspectionAccessibility.vue'
import InspectionComponents from './InspectionComponents.vue'
import { useInspection } from './use-inspection.js'

const props = defineProps<{
  /** Frame scope supplied by the host. */
  context: FrameScopedContext
  /** Reads the last pick made by the Pick element tool. */
  picked: () => InspectionPick | undefined
}>()
const { available, variantAvailable, domAvailable, componentsAvailable, componentDetailsAvailable, auditAvailable, pickAvailable, highlightAvailable, result, domResult, components, component, audit, lease, error, running, operationLabel, clearDom, readState, readDom, readComponents, readComponent, runAudit, highlight, clearHighlight } = useInspection(toRef(props, 'context'))
const inlineLoadingVisible = useLoadingDelay(() => running.value && !!(result.value || domResult.value || components.value || audit.value))
const selector = ref('')
const pickMessage = ref<string>()
const pickFailed = ref(false)
// A pick belongs to the frame and document that produced it; any other pick is ignored.
watch(() => props.picked(), (picked) => {
  const owner = props.context.inspection?.owner
  if (!picked || !owner || picked.frameKey !== props.context.frame.key || !sameInspectionOwner(picked.owner, owner)) return
  pickMessage.value = picked.message
  if (!picked.failed && lease.value) void clearHighlight()
  pickFailed.value = picked.failed === true
  if (picked.selector) {
    selector.value = picked.selector
    if (domAvailable.value) void readDom(picked.selector)
  }
  else if (!picked.failed) {
    selector.value = ''
    clearDom()
  }
}, { immediate: true })
</script>

<template>
  <section class="histoire-inspection">
    <WorkbenchPaneHeader title="Inspection">
      <WorkbenchPanelAction v-if="variantAvailable" icon="renew" label="Read state" :disabled="running" @click="readState" />
    </WorkbenchPaneHeader>
    <WorkbenchEmptyState v-if="!available" icon="information" title="Inspection unavailable" />
    <template v-else>
      <p v-if="pickMessage" :role="pickFailed ? 'alert' : 'status'" class="histoire-inspection-muted">
        {{ pickMessage }}
      </p>
      <div v-if="domAvailable || highlightAvailable || pickAvailable" class="histoire-inspection-row">
        <label class="histoire-inspection-field">
          <span>CSS selector</span>
          <input v-model="selector" type="text" class="histoire-inspection-input" placeholder="Story root" @keydown.enter.prevent="!running && readDom(selector.trim() || undefined)">
        </label>
        <HstButton v-if="domAvailable" color="flat" type="button" :disabled="running" @click="readDom(selector.trim() || undefined)">
          Read DOM
        </HstButton>
        <HstButton v-if="highlightAvailable && !lease" color="flat" type="button" :disabled="running || !selector.trim()" @click="highlight(selector.trim())">
          Highlight
        </HstButton>
        <HstButton v-else-if="highlightAvailable" color="flat" type="button" :disabled="running" @click="clearHighlight">
          Clear highlight
        </HstButton>
      </div>
      <div v-if="componentsAvailable" class="histoire-inspection-block">
        <HstButton color="flat" type="button" :disabled="running" @click="readComponents">
          Read components
        </HstButton>
      </div>
      <div v-if="auditAvailable" class="histoire-inspection-block">
        <WorkbenchPanelAction icon="checkmark" label="Run audit" :disabled="running" @click="runAudit" />
      </div>
      <WorkbenchLoadingState v-if="running && !result && !domResult && !components && !audit" :title="`Reading ${operationLabel}`" />
      <WorkbenchEmptyState v-else-if="!result && !domResult && !components && !audit && !error" icon="search" :title="variantAvailable ? 'Read current state' : domAvailable ? 'Inspect current DOM' : componentsAvailable ? 'Read components' : auditAvailable ? 'Run audit' : 'Pick an element'" />
      <div v-if="inlineLoadingVisible" role="status" class="histoire-inspection-muted">
        <HstPulsatingDisc immediate :size="12" /> Reading {{ operationLabel }}
      </div>
      <section v-if="result" aria-label="State" class="histoire-inspection-block">
        <h3>State</h3>
        <pre class="histoire-inspection-pre">{{ JSON.stringify(result.state, null, 2) }}</pre>
      </section>
      <WorkbenchEmptyState v-if="domResult && !domResult.matched" icon="search" title="No matching element" />
      <section v-else-if="domResult" aria-label="DOM" class="histoire-inspection-block">
        <h3>DOM</h3>
        <pre class="histoire-inspection-pre">{{ JSON.stringify(domResult.nodes, null, 2) }}</pre>
      </section>
      <InspectionComponents v-if="components" :tree="components" :details="component" :can-read-details="componentDetailsAvailable" :running="running" @select="readComponent" />
      <InspectionAccessibility v-if="audit" :audit="audit" />
      <p v-if="error && (result || domResult || components || audit)" role="alert" class="histoire-inspection-error">
        {{ error }}
      </p>
      <WorkbenchErrorState v-else-if="error" :title="`Could not read ${operationLabel}`">
        {{ error }}
      </WorkbenchErrorState>
    </template>
  </section>
</template>
