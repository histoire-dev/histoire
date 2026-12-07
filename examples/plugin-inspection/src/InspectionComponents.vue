<script setup lang="ts">
import type { HistoireComponentInspection, HistoireComponentTreeInspection, HistoireReadonly } from '@histoire/protocol'
import { HstButton } from '@histoire/controls/vue'
import { WorkbenchEmptyState } from '@histoire/plugin-kit/vue'
import { computed } from 'vue'

const props = defineProps<{
  /** Detached tree belonging to the current actor. */
  tree: HistoireReadonly<HistoireComponentTreeInspection>
  /** Selected component's detached details, if loaded. */
  details?: HistoireReadonly<HistoireComponentInspection>
  /** Current actor supports component detail reads. */
  canReadDetails: boolean
  /** Another inspection is in progress. */
  running: boolean
}>()
const emit = defineEmits<{ select: [id: string] }>()
/** Safe details as shown text; read through a plain shape so the deeply readonly type is not instantiated. */
const detailsText = computed(() => {
  const details = props.details as unknown as { props: unknown, state?: unknown } | undefined
  return details ? JSON.stringify({ props: details.props, ...(details.state ? { state: details.state } : {}) }, null, 2) : ''
})
/** Parent labels preserve hierarchy without exposing runtime instances. */
const labels = computed(() => new Map(props.tree.nodes.map(node => [node.id, node.name])))
</script>

<template>
  <section aria-label="Components" class="histoire-inspection-block">
    <h3>
      Components
    </h3>
    <p v-if="tree.coverage === 'partial'" class="histoire-inspection-muted">
      Partial coverage: {{ tree.limitations.join(', ') }}
    </p>
    <p v-if="tree.truncated || tree.omittedCount" class="histoire-inspection-muted">
      Some components were omitted
    </p>
    <WorkbenchEmptyState v-if="!tree.nodes.length" icon="search" title="No components" />
    <ul v-else>
      <li v-for="node in tree.nodes" :key="node.id">
        <HstButton v-if="canReadDetails" color="flat" type="button" :disabled="running" @click="emit('select', node.id)">
          {{ node.name }}
        </HstButton>
        <span v-else>{{ node.name }}</span>
        <span v-if="node.parentId" class="histoire-inspection-muted"> in {{ labels.get(node.parentId) }}</span>
      </li>
    </ul>
    <section v-if="details" aria-label="Component details">
      <h4>Component details</h4>
      <pre class="histoire-inspection-pre">{{ detailsText }}</pre>
    </section>
  </section>
</template>
