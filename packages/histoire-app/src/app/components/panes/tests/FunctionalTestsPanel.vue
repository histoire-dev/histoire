<script setup lang="ts">
import type { HistoireTarget } from '@histoire/protocol'
import type { WorkbenchTestRow } from './types.js'
import { BuiltinIcon, HstSwitch } from '@histoire/controls/vue'
import { getHistoireTargetKey } from '@histoire/protocol'
import { useHistoireSnapshot } from '@histoire/vue'
import { useHistoireContext, useHistoireResource } from '@histoire/vue/internal'
import { computed, ref, useId } from 'vue'
import WorkbenchEmptyState from '../../shell/WorkbenchEmptyState.vue'
import WorkbenchErrorState from '../../shell/WorkbenchErrorState.vue'
import WorkbenchGuideLink from '../../shell/WorkbenchGuideLink.vue'
import WorkbenchPaneHeader from '../../shell/WorkbenchPaneHeader.vue'
import WorkbenchPanelAction from '../../shell/WorkbenchPanelAction.vue'

import { useWorkbenchTestsModel } from './model.js'
import { getCollectionFailure } from './projection.js'
import TestsFilter from './TestsFilter.vue'
import TestsSummary from './TestsSummary.vue'
import TestsTree from './TestsTree.vue'

const emit = defineEmits<{ select: [target: HistoireTarget], error: [error: unknown] }>()
const { session } = useHistoireContext()
const snapshot = useHistoireSnapshot()
const model = useWorkbenchTestsModel()
const filter = ref<'failing' | 'all' | 'changed'>('failing')
const watchModeId = `histoire-watch-tests-${useId()}`
let active = true
useHistoireResource(() => {
  active = false
})
const setup = computed(() => (model?.error.value as { code?: string } | null)?.code === 'DEPENDENCY_MISSING')
const details = computed(() => {
  const error = model?.error.value
  return error ? (error instanceof Error ? error.message : String(error)).split('\n') : []
})
const failure = computed(() => model && !model.running.value ? getCollectionFailure(model.visibleRows.value) : null)
const hasResults = computed(() => model?.rows.value.some(row => row.summary))
/** Selection is canonical; root translates successful activation into inspector Tests tab. */
async function select(row: WorkbenchTestRow) {
  if (!row.selectable) return
  const source = session.getSnapshot().source
  try {
    await session.selection.select(row.target)
    const current = session.getSnapshot()
    if (active && !current.stale && current.selection && getHistoireTargetKey(current.selection) === getHistoireTargetKey(row.target) && current.source?.sourceId === source?.sourceId && current.source?.epoch === source?.epoch && current.source?.revision === source?.revision) emit('select', row.target)
  }
  catch (error) { if (active) emit('error', error) }
}
</script>

<template>
  <section class="tests-panel htw:flex htw:flex-col htw:h-full htw:min-h-0 htw:bg-surface htw:text-text" aria-label="Tests">
    <WorkbenchPaneHeader title="Tests">
      <WorkbenchPanelAction v-if="model?.running.value" icon="stop-filled-alt" label="Stop" @click="model.cancel()" />
      <WorkbenchPanelAction v-else icon="play-filled-alt" label="Run all" :disabled="!model?.canRun.value" @click="model?.runAll()" />
    </WorkbenchPaneHeader>
    <template v-if="model">
      <TestsSummary :summary="model.summary.value" :running="model.running.value" :completed="model.completed.value" :total="model.total.value" />
      <TestsFilter v-model="filter" />
      <WorkbenchErrorState v-if="setup || failure" fill :title="setup ? 'Test setup required' : 'Test run failed'">
        {{ details[0] ?? failure }}
        <code v-if="setup && details[1]" class="htw:block htw:mt-3 htw:p-3 htw:rounded-lg htw:bg-chip htw:text-text htw:text-left htw:select-all">{{ details[1] }}</code>
        <template v-if="setup" #actions>
          <WorkbenchGuideLink href="https://histoire.dev/guide/testing.html" label="Setup guide" />
        </template>
      </WorkbenchErrorState>
      <template v-else>
        <p v-if="details.length" class="htw:my-2.5 htw:mx-pane-gutter htw:text-danger-text htw:text-[12px] htw:wrap-anywhere" role="alert">
          {{ details[0] }}
        </p>
        <WorkbenchEmptyState v-if="!model.visibleRows.value.length && !hasResults && !model.running.value" icon="chemistry" title="No tests run" tone="neutral" />
        <TestsTree v-else-if="model.visibleRows.value.length || !model.running.value" :rows="model.visibleRows.value" :filter="filter" :selected="snapshot.selection" @select="select" />
      </template>
      <footer class="htw:mt-auto htw:border-t htw:border-solid htw:border-border">
        <label :for="watchModeId" class="htw:flex htw:items-center htw:gap-[9px] htw:box-border htw:[inline-size:100%] htw:[min-inline-size:0] htw:py-3.5 htw:px-pane-gutter htw:cursor-pointer htw:hover:bg-chip htw:data-[disabled]:[cursor:default] htw:data-[disabled]:hover:bg-transparent" :data-disabled="!model.canRun.value || undefined">
          <BuiltinIcon class="htw:flex-none htw:text-muted" icon="view" :size="16" />
          <span class="htw:flex-1 htw:[min-inline-size:0] htw:text-[12px] htw:font-bold">Watch mode</span>
          <HstSwitch :id="watchModeId" class="htw:flex-none" layout="inline" aria-label="Watch tests" :model-value="model.watchTests.value" :disabled="!model.canRun.value" @update:model-value="model.setWatch($event)" />
        </label>
      </footer>
    </template>
    <WorkbenchEmptyState v-else icon="test-tool" title="Server tests unavailable" />
  </section>
</template>
