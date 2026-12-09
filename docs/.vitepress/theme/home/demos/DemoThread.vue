<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import HstPulsatingDisc from '../../../../../packages/histoire-controls/src/components/HstPulsatingDisc.vue'
import { useOnceVisible } from '../useOnceVisible'
import DemoIcon from './DemoIcon.vue'

/** Prompt typed into the composer, then answered by the agent. */
const prompt = 'Make the primary button rounder'
const typed = ref('')
/** Step of the scripted exchange: typing, sent, planned, applied. */
const step = ref<'typing' | 'sent' | 'planned' | 'applied'>('typing')
let timers: ReturnType<typeof setTimeout>[] = []

/** Replays the scripted exchange from the start. */
function play() {
  timers.forEach(clearTimeout)
  timers = []
  typed.value = ''
  step.value = 'typing'
  for (let i = 1; i <= prompt.length; i++) timers.push(setTimeout(() => (typed.value = prompt.slice(0, i)), 500 + i * 45))
  const end = 500 + prompt.length * 45
  timers.push(setTimeout(() => (step.value = 'sent'), end + 500), setTimeout(() => (step.value = 'planned'), end + 1700))
}
/** Element watched so the exchange starts when it scrolls into view. */
const root = ref<HTMLElement | null>(null)
useOnceVisible(root, play)
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div ref="root" class="demo">
    <div class="target">
      <span class="cmp" :class="{ round: step === 'applied' }">Click me</span>
      <i class="pin"><DemoIcon icon="chat" :size="12" /></i>
    </div>
    <div class="thread">
      <p class="crumb">
        BaseButton › playground
      </p>
      <p v-if="step === 'typing'" class="composer">
        {{ typed }}<span class="caret" />
      </p>
      <template v-else>
        <p class="me">
          {{ prompt }}
        </p>
        <p v-if="step === 'sent'" class="agent muted">
          <HstPulsatingDisc :size="12" immediate />Agent is reading BaseButton.vue
        </p>
        <div v-else class="agent">
          <b>Plan</b> Raise <code>border-radius</code> to 999px in BaseButton.vue.
          <span v-if="step === 'planned'" class="row"><button class="ok" @click="step = 'applied'">Approve plan</button><button class="no" @click="play">Replay</button></span>
          <span v-else class="row done">Applied · 1 file changed <button class="no" @click="play">Replay</button></span>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.demo { display: flex; flex-direction: column; justify-content: flex-start; gap: 22px; height: 340px; box-sizing: border-box; padding: 40px 24px 24px; background-color: var(--h-canvas); background-image: radial-gradient(var(--h-border) 1px, transparent 1px); background-size: 16px 16px; }
.target { position: relative; align-self: flex-start; }
.cmp { display: inline-block; padding: 8px 16px; border-radius: 6px; background: var(--h-accent); color: var(--h-on-accent); font: 600 13px var(--h-sans); transition: border-radius .4s; }
.cmp.round { border-radius: 999px; }
.pin { position: absolute; top: -10px; right: -10px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50% 50% 50% 0; background: var(--h-text); color: var(--h-surface); font-size: 11px; font-style: normal; }
.thread { width: 100%; max-width: 340px; min-height: 148px; padding: 12px; border: 1px solid var(--h-border); border-radius: 12px; background: var(--h-surface); box-shadow: 0 12px 32px rgb(0 0 0 / .18); font-size: 12px; line-height: 1.5; }
.crumb { margin: 0 0 8px; color: var(--h-muted); }
.composer { min-height: 40px; margin: 0; padding: 8px 10px; border: 1px solid var(--h-accent); border-radius: 8px; outline: 3px solid var(--h-accent-soft); color: var(--h-text); }
.caret { display: inline-block; width: 1px; height: 13px; margin-left: 1px; vertical-align: -2px; background: var(--h-text); animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.me { margin: 0 0 8px; padding: 6px 10px; border-radius: 8px; background: var(--h-chip); color: var(--h-text); }
.agent { margin: 0; padding: 8px 10px; border-radius: 8px; background: var(--h-accent-soft); color: var(--h-accent-text); }
.agent.muted { display: flex; align-items: center; gap: 8px; background: none; color: var(--h-muted); padding: 0 4px; }
.agent code { padding: 0 4px; border-radius: 3px; background: var(--h-chip); font-size: 11px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 8px; }
button { height: 26px; padding: 0 10px; border-radius: 7px; font: 600 11px var(--h-sans); cursor: pointer; }
.ok { border: 0; background: var(--h-accent); color: var(--h-on-accent); }
.no { border: 1px solid var(--h-border); background: var(--h-surface); color: var(--h-text); }
</style>
