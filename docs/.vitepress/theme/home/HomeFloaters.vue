<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useScriptedChat } from './useScriptedChat'

/** Live toggle and slider values so the floating frames are really interactive. */
const toggled = ref(true)
const volume = ref(64)
/** The agent exchange pinned to the danger button: typed, then streamed. */
const chat = useScriptedChat({ prompt: 'Make this less shouty', reply: 'Softened the red and kept contrast at AA.', startDelay: 1500 })
/** Root element, used to read the pointer position relative to the hero. */
const root = ref<HTMLElement | null>(null)

/** Pointer position in the -1..1 range, eased toward the target for a soft parallax. */
let tx = 0
let ty = 0
let cx = 0
let cy = 0
let frame = 0

/** Updates the parallax target from the pointer position over the whole window. */
function onMove(event: PointerEvent) {
  tx = (event.clientX / window.innerWidth - 0.5) * 2
  ty = (event.clientY / window.innerHeight - 0.5) * 2
}

/** Eases the current offset toward the target and writes it as CSS variables. */
function tick() {
  cx += (tx - cx) * 0.06
  cy += (ty - cy) * 0.06
  root.value?.style.setProperty('--mx', cx.toFixed(3))
  root.value?.style.setProperty('--my', cy.toFixed(3))
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  window.addEventListener('pointermove', onMove, { passive: true })
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="root" class="floaters">
    <figure class="f a" style="--d: 14">
      <div class="box">
        <span class="target" data-size="96 × 36"><button class="b primary" tabindex="-1">Save changes</button></span>
      </div>
    </figure>

    <figure class="f b" style="--d: 22">
      <div class="box col">
        <span class="lbl">Email</span>
        <span class="target" data-size="172 × 34"><input class="in" value="hello@example.com" aria-label="Email"></span>
      </div>
    </figure>

    <figure class="f c" style="--d: 10">
      <div class="box">
        <label class="target" data-size="40 × 22">
          <input v-model="toggled" type="checkbox" class="sw" aria-label="Toggle">
        </label>
      </div>
    </figure>

    <figure class="f d" style="--d: 18">
      <div class="box">
        <span class="target" data-size="84 × 36"><button class="b danger" tabindex="-1">Delete</button></span>
        <span class="pin">
          <i>✦</i>
          <span class="thread" :class="{ on: chat.phase.value !== 'idle' }">
            <span class="me">{{ chat.typed.value }}<i v-if="chat.phase.value === 'typing'" class="caret" /></span>
            <span v-if="chat.phase.value !== 'typing' && chat.phase.value !== 'idle'" class="agent">
              <b>Agent</b>
              <span v-if="chat.phase.value === 'thinking'" class="dots"><i /><i /><i /></span>
              <template v-else>{{ chat.streamed.value }}<i v-if="chat.phase.value === 'streaming'" class="caret" /></template>
            </span>
          </span>
        </span>
      </div>
    </figure>

    <figure class="f e" style="--d: 26">
      <div class="box">
        <span class="target" data-size="150 × 20"><input v-model="volume" type="range" class="range" aria-label="Volume"></span>
      </div>
    </figure>

    <figure class="f g" style="--d: 12">
      <div class="box">
        <span class="target" data-size="124 × 24"><span class="chips"><b>stable</b><b class="on">beta</b><b>alpha</b></span></span>
      </div>
    </figure>
  </div>
</template>

<style scoped>
.floaters { position: absolute; inset: 0; pointer-events: none; display: none; }
@media (min-width: 1360px) { .floaters { display: block; } }
.f { position: absolute; margin: 0; pointer-events: auto; transform: translate(calc(var(--mx, 0) * var(--d) * -1px), calc(var(--my, 0) * var(--d) * -1px)); }
.a { left: 1%; top: 100px; } .b { left: 4%; top: 290px; } .c { left: 3%; top: 440px; }
.d { right: 1%; top: 120px; } .e { right: 4%; top: 330px; } .g { right: calc(3% + 6px); top: 456px; }
.box { position: relative; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 18px 20px; border: 1px solid var(--h-border); border-radius: var(--h-radius-control); background: var(--h-surface); box-shadow: 0 8px 28px rgb(0 0 0 / .08); transition: border-color .2s; }
.f:hover .box { border-color: var(--h-accent); }
.col { flex-direction: column; align-items: stretch; gap: 6px; }
.lbl { font: 600 11px var(--h-mono); color: var(--h-text); text-align: left; }
/* Measure tool look: hovering a component tints its box and shows its size, like the workbench canvas. */
.target { position: relative; display: inline-flex; }
.target::before { content: ''; position: absolute; inset: -6px; border: 1px dashed transparent; background: transparent; border-radius: 4px; transition: .15s; pointer-events: none; }
.f:hover .target::before { border-color: rgb(249 115 22 / .8); background: rgb(249 115 22 / .12); }
.target::after { content: attr(data-size); position: absolute; left: 50%; top: calc(100% + 12px); transform: translateX(-50%); padding: 1px 6px; border-radius: 4px; background: rgb(249 115 22); color: #fff; font: 600 10px var(--h-mono); white-space: nowrap; opacity: 0; transition: opacity .15s; pointer-events: none; }
.f:hover .target::after { opacity: 1; }
button.b { padding: 8px 14px; border: 0; border-radius: var(--h-radius-control); font: 600 13px var(--h-sans); cursor: pointer; transition: transform .1s; }
button.b:active { transform: scale(.96); }
.b.primary { background: var(--h-accent); color: var(--h-on-accent); }
.b.danger { background: var(--h-danger); color: #fff; }
.in { width: 172px; padding: 7px 10px; border: 1px solid var(--h-accent); border-radius: var(--h-radius-control); background: var(--h-input); color: var(--h-text); font: 13px var(--h-sans); outline: 3px solid var(--h-accent-soft); }
.sw { appearance: none; position: relative; width: 40px; height: 22px; margin: 0; border-radius: 999px; background: var(--h-border); cursor: pointer; transition: background .2s; }
.sw::after { content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .2s; }
.sw:checked { background: var(--h-accent); }
.sw:checked::after { transform: translateX(18px); }
.range { width: 150px; accent-color: var(--h-accent); }
.chips { display: inline-flex; gap: 4px; }
.chips b { padding: 2px 8px; border: 1px solid var(--h-border); border-radius: 999px; background: var(--h-chip); font: 600 11px var(--h-mono); color: var(--h-muted); }
.chips b.on { border-color: var(--h-accent); background: var(--h-accent-soft); color: var(--h-accent-text); }
/* An agent thread pinned to the canvas, like a canvas comment. */
.pin { position: static; }
.pin i { position: absolute; top: -12px; right: -12px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; background: var(--h-accent); color: var(--h-on-accent); font-size: 12px; font-style: normal; box-shadow: 0 4px 12px rgb(0 0 0 / .2); animation: pop .5s 1.2s both cubic-bezier(.2, 1.6, .4, 1); }
/* The card keeps its final height from the start so streaming text never moves what is around it. */
.thread { position: absolute; top: calc(100% + 14px); right: -12px; display: flex; flex-direction: column; gap: 6px; width: 210px; min-height: 96px; padding: 10px; border: 1px solid var(--h-border); border-radius: var(--h-radius-button); background: var(--h-surface); box-shadow: 0 12px 32px rgb(0 0 0 / .15); font-size: 12px; line-height: 1.45; color: var(--h-body); text-align: left; opacity: 0; transform: translateY(-4px); transition: opacity .3s, transform .3s; }
.thread.on { opacity: 1; transform: none; }
.thread .agent { padding: 6px 8px; border-radius: 6px; background: var(--h-accent-soft); color: var(--h-accent-text); }
.thread .caret { display: inline-block; width: 1px; height: 12px; margin-left: 1px; vertical-align: -2px; background: currentColor; animation: blink 1s steps(1) infinite; }
.thread .dots { display: inline-flex; gap: 3px; margin-left: 2px; vertical-align: 1px; }
.thread .dots i { width: 4px; height: 4px; border-radius: 50%; background: currentColor; animation: bounce 1s ease-in-out infinite; }
.thread .dots i:nth-child(2) { animation-delay: .15s; } .thread .dots i:nth-child(3) { animation-delay: .3s; }
.thread b { margin-right: 4px; }
@keyframes pop { from { transform: scale(0); } }
@keyframes blink { 50% { opacity: 0; } }
@keyframes bounce { 50% { transform: translateY(-3px); opacity: .5; } }
@media (prefers-reduced-motion: reduce) { .pin i { animation: none; } .thread { transition: none; } .thread .caret, .thread .dots i { animation: none; } }
</style>
