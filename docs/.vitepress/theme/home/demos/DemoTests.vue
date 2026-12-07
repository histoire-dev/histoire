<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useOnceVisible } from '../useOnceVisible'

/** Test cases of the sample story, run in order with one scripted failure. */
const cases = [
  { name: 'renders the mocked dependency output', pass: true },
  { name: 'calls the mocked module with the visitor name', pass: true },
  { name: 'shows a loading state first', pass: false },
  { name: 'localizes the greeting', pass: true },
  { name: 'animates the greeting', pass: true },
]
type State = 'idle' | 'running' | 'pass' | 'fail'
/** Visual state of each case. */
const states = ref<State[]>(cases.map(() => 'idle'))
/** Whether a run is in progress. */
const running = ref(false)
/** Pending case timers. */
let timers: ReturnType<typeof setTimeout>[] = []

/** Runs every case one after the other, like Run all in the Tests pane. */
function run() {
  // Drop timers of a previous run so two runs never interleave.
  timers.forEach(clearTimeout)
  timers = []
  running.value = true
  states.value = cases.map(() => 'idle')
  cases.forEach((c, i) => {
    timers.push(setTimeout(() => (states.value[i] = 'running'), i * 650), setTimeout(() => {
      states.value[i] = c.pass ? 'pass' : 'fail'
    }, i * 650 + 500))
  })
  // Single completion timer after the last case settles.
  timers.push(setTimeout(() => (running.value = false), cases.length * 650 + 50))
}
/** Element watched so the first run starts when it scrolls into view. */
const root = ref<HTMLElement | null>(null)
useOnceVisible(root, () => timers.push(setTimeout(run, 400)))
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div ref="root" class="demo">
    <div class="head">
      <b>Tests</b>
      <span class="bar"><i :style="{ width: `${(states.filter(s => s === 'pass' || s === 'fail').length / cases.length) * 100}%` }" /></span>
      <button :disabled="running" @click="run">
        {{ running ? 'Running…' : 'Run all' }}
      </button>
    </div>
    <ul>
      <li v-for="(c, i) in cases" :key="c.name" :class="states[i]">
        <i class="mark">
          <svg v-if="states[i] === 'pass'" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <svg v-else-if="states[i] === 'fail'" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
        </i>{{ c.name }}
      </li>
    </ul>
    <p v-if="states[2] === 'fail'" class="err">
      AssertionError: expected 'Vitest Mock' to contain 'Loading greeting'
    </p>
  </div>
</template>

<style scoped>
.demo { height: 340px; box-sizing: border-box; padding: 18px; background: var(--h-surface); font-size: 12.5px; }
.head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; color: var(--h-text); }
.bar { flex: 1; height: 4px; border-radius: 4px; background: var(--h-chip); overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--h-accent); transition: width .4s; }
button { height: 28px; padding: 0 12px; border: 0; border-radius: 8px; background: var(--h-accent); color: var(--h-on-accent); font: 600 12px var(--h-sans); cursor: pointer; }
button:disabled { opacity: .6; cursor: default; }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 10px; padding: 6px 0; min-width: 0; color: var(--h-muted); }
li.running { color: var(--h-text); }
li.pass { color: var(--h-body); } li.fail { color: var(--h-danger); }
.mark { display: grid; flex: none; place-items: center; width: 16px; height: 16px; border: 1.5px solid var(--h-border); border-radius: 50%; font-style: normal; }
.running .mark { border-color: var(--h-accent); border-top-color: transparent; animation: spin .7s linear infinite; }
.pass .mark { border-color: var(--h-accent); background: var(--h-accent); color: var(--h-on-accent); }
.fail .mark { border-color: var(--h-danger); background: var(--h-danger); color: #fff; }
@keyframes spin { to { transform: rotate(360deg); } }
.err { margin: 8px 0 0; overflow-wrap: anywhere; padding: 8px 10px; border-radius: 8px; background: rgb(239 68 68 / .1); color: var(--h-danger); font: 11px var(--h-mono); }
</style>
