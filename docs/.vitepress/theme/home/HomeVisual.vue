<script setup lang="ts">
import { computed, ref } from 'vue'

/** Divider position in percent: left shows the approved baseline, right the new render. */
const split = ref(50)
/** Whether the change was approved, after which both sides match. */
const approved = ref(false)

/** Number of approved changes so far; the baseline and the new render alternate colors each round. */
const round = ref(0)
/** Colors the button takes in turn, so every approval makes the next change a different one. */
const colors = ['green', 'purple'] as const
/** Color of the approved baseline before this round's change. */
const baseColor = computed(() => colors[round.value % 2])
/** Color of the new render under review. */
const newColor = computed(() => colors[(round.value + 1) % 2])

/** Share of changed pixels shown in the report line. */
const changed = computed(() => (approved.value ? '0%' : '24.1%'))

/** Approves the change; the baseline is replaced and the slider resets. */
function approve() {
  approved.value = true
  split.value = 50
}
/** Starts the next round: the approved render is now the baseline and a different change comes in. */
function reset() {
  round.value++
  approved.value = false
}
</script>

<template>
  <section class="visual">
    <div class="intro">
      <p class="eyebrow">
        VISUAL TESTING
      </p>
      <h2>Compare renders with approved images</h2>
      <p>
        Histoire captures your variants and compares them with approved baselines. Drag to compare the new render with the approved one, then approve it from the workbench, or let CI fail the build.
      </p>
    </div>

    <div class="review">
      <div class="head">
        <span class="name"><b>BaseButton</b> / primary</span>
        <span class="pill" :class="{ ok: approved }">{{ approved ? 'Passed' : 'Changed' }} · {{ changed }}</span>
      </div>
      <div class="stage" :style="{ '--p': `${split}%` }">
        <div class="layer base">
          <span class="b" :class="approved ? newColor : baseColor">Continue</span>
        </div>
        <div class="layer next" :class="{ same: approved }">
          <span class="b" :class="newColor">Continue</span>
        </div>
        <span class="tag l">Baseline</span><span class="tag r">{{ approved ? 'Baseline' : 'New' }}</span>
        <span class="handle" />
        <input v-model.number="split" type="range" min="0" max="100" aria-label="Compare baseline and new render">
      </div>
      <div class="foot">
        <span class="meta">200 × 96 · threshold 0.1</span>
        <span class="grow" />
        <button v-if="approved" class="ghost" @click="reset">
          Make a change
        </button>
        <button v-else class="main" @click="approve">
          Approve baseline
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Warning pill text color, with a lighter value on dark surfaces (the docs toggle `html.dark`). */
.visual { --pill-warn: rgb(180 83 9); display: grid; gap: 36px; max-width: 1400px; margin: 0 auto; padding: 96px 24px 0; }
@media (min-width: 1000px) { .visual { grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; align-items: center; } .intro { order: 2; } }
html.dark .visual { --pill-warn: rgb(252 211 77); }
.eyebrow { margin: 0 0 12px; font: 600 12px var(--h-mono); letter-spacing: .08em; color: var(--h-accent-text); }
h2 { margin: 0 0 14px; border: 0; padding: 0; color: var(--h-text); font-size: clamp(28px, 4vw, 40px); line-height: 1.12; letter-spacing: -.025em; font-weight: 800; }
.intro p:last-child { margin: 0; line-height: 1.65; font-size: 17px; color: var(--h-muted); }
.review { overflow: hidden; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); box-shadow: var(--h-shadow-panel); }
.head, .foot { display: flex; align-items: center; gap: 12px; padding: 12px 16px; }
.head { border-bottom: 1px solid var(--h-border); }
.foot { border-top: 1px solid var(--h-border); }
.name { font: 12px var(--h-mono); color: var(--h-muted); } .name b { color: var(--h-text); }
.pill { margin-left: auto; padding: 2px 10px; border-radius: 999px; background: rgb(245 158 11 / .15); color: var(--pill-warn); font: 600 11px var(--h-mono); }
.pill.ok { background: var(--h-accent-soft); color: var(--h-accent-text); }
.stage { position: relative; height: 300px; overflow: hidden; background-color: var(--h-canvas); background-image: radial-gradient(var(--h-border) 1px, transparent 1px); background-size: 16px 16px; user-select: none; }
.layer { position: absolute; inset: 0; display: grid; place-items: center; }
.next { clip-path: inset(0 0 0 var(--p)); }
.b { padding: 12px 22px; font: 600 16px var(--h-sans); }
.green { border-radius: 8px; background: var(--h-accent); color: var(--h-on-accent); }
.purple { border-radius: 8px; background: rgb(99 102 241); color: #fff; }
.tag { position: absolute; top: 12px; padding: 2px 8px; border-radius: 999px; background: var(--h-surface); border: 1px solid var(--h-border); font: 600 10px var(--h-mono); color: var(--h-muted); }
.tag.l { left: 12px; } .tag.r { right: 12px; }
.handle { position: absolute; top: 0; bottom: 0; left: var(--p); width: 2px; background: var(--h-accent); transform: translateX(-1px); pointer-events: none; }
.handle::after { content: '↔'; position: absolute; top: 28px; left: 50%; width: 28px; height: 28px; display: grid; place-items: center; transform: translateX(-50%); border-radius: 50%; background: var(--h-accent); color: var(--h-on-accent); font-size: 14px; }
/* The range input is invisible, so its keyboard focus is shown on the handle. */
.stage:focus-within .handle::after { outline: 2px solid var(--h-text); outline-offset: 2px; }
.stage input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
.grow { flex: 1; }
.meta { font: 11px var(--h-mono); color: var(--h-muted); }
.main, .ghost { height: 32px; padding: 0 14px; border-radius: var(--h-radius-button); font: 600 13px var(--h-sans); cursor: pointer; }
.main { border: 0; background: var(--h-accent); color: var(--h-on-accent); }
.ghost { border: 1px solid var(--h-border); background: var(--h-surface); color: var(--h-text); }
</style>
