<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import HstPulsatingDisc from '../../../../../packages/histoire-controls/src/components/HstPulsatingDisc.vue'
import DemoIcon from './DemoIcon.vue'

/** Scripted axe-style findings for a button without a label. */
const issues = [
  { rule: 'Buttons must have discernible text', fix: 'Add visible text or an aria-label.' },
  { rule: 'Select element must have an accessible name', fix: 'Associate a <label> with the select.' },
]
/** Whether a scan is in progress. */
const scanning = ref(false)
/** Number of findings currently listed. */
const shown = ref(2)
/** Index of the finding whose fix is expanded. */
const open = ref<number | null>(null)
/** Pending scan timer, cleared on rerun and unmount. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Re-runs the audit: results clear, then come back after a short scan. */
function run() {
  scanning.value = true
  shown.value = 0
  clearTimeout(timer)
  timer = setTimeout(() => {
    scanning.value = false
    shown.value = issues.length
  }, 900)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="demo">
    <div class="head">
      <b>Accessibility</b><span class="count">{{ shown }} violations</span>
      <button :disabled="scanning" @click="run">
        <HstPulsatingDisc v-if="scanning" :size="12" immediate /><DemoIcon v-else icon="play-filled-alt" :size="12" />{{ scanning ? 'Scanning' : 'Run' }}
      </button>
    </div>
    <p v-if="scanning" class="note scan">
      <HstPulsatingDisc :size="12" immediate />Running axe-core on the selected variant
    </p>
    <p v-else-if="!shown" class="ok">
      No violations found
    </p>
    <p v-else class="note">
      2 critical · 0 serious · 41 rules passed
    </p>
    <ul>
      <li v-for="(i, n) in issues.slice(0, shown)" :key="i.rule">
        <button class="item" type="button" :aria-expanded="open === n" @click="open = open === n ? null : n">
          <DemoIcon icon="error-filled" :size="14" class="bad" /><span class="crit">critical</span>{{ i.rule }}
        </button>
        <p v-if="open === n" class="fix">
          {{ i.fix }}
        </p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.demo { height: 340px; box-sizing: border-box; padding: 18px; background: var(--h-surface); font-size: 12.5px; }
.head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; color: var(--h-text); }
.count { flex: 1; font: 11px var(--h-mono); color: var(--h-muted); }
.head button { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border: 0; border-radius: 8px; background: var(--h-accent); color: var(--h-on-accent); font: 600 12px var(--h-sans); cursor: pointer; }
ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px; border: 1px solid var(--h-border); border-radius: 8px; background: var(--h-input); color: var(--h-text); font: 12.5px var(--h-sans); text-align: left; cursor: pointer; }
.crit { padding: 1px 6px; border-radius: 4px; background: var(--h-danger); color: #fff; font: 600 10px var(--h-mono); }
.fix { margin: 6px 0 0 10px; color: var(--h-muted); }
.scan { display: flex; align-items: center; gap: 8px; }
.bad { color: var(--h-danger); }
.ok { color: var(--h-accent-text); }
.note { margin: 0 0 12px; font: 11.5px var(--h-mono); color: var(--h-muted); }
</style>
