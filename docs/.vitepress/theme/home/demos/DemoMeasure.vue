<script setup lang="ts">
import { ref } from 'vue'

/** Whether the pointer is over the component, and whether the measurement is locked. */
const hover = ref(false)
const locked = ref(false)
</script>

<template>
  <div class="demo">
    <p class="hint">
      {{ locked ? 'Locked. Click again to release' : 'Hover the button, click to lock' }}
    </p>
    <div class="stage">
      <span class="margin" :class="{ on: hover || locked }">
        <span class="box" :class="{ on: hover || locked }" @pointerenter="hover = true" @pointerleave="hover = false" @click="locked = !locked">
          <button class="cmp" tabindex="-1">Click me</button>
          <i class="tag">84 × 36</i>
          <i class="pad t">8</i><i class="pad l">16</i>
        </span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.demo { position: relative; height: 340px; box-sizing: border-box; background-color: var(--h-canvas); background-image: radial-gradient(var(--h-border) 1px, transparent 1px); background-size: 16px 16px; }
.hint { position: absolute; left: 0; right: 0; bottom: 14px; margin: 0; text-align: center; font: 11px var(--h-mono); color: var(--h-muted); }
.stage { display: grid; place-items: center; height: 100%; box-sizing: border-box; padding-bottom: 28px; }
.margin { padding: 18px; border-radius: 4px; transition: background .15s; }
.margin.on { background: rgb(249 115 22 / .22); }
.box { position: relative; display: block; padding: 8px 16px; cursor: crosshair; transition: background .15s, outline-color .15s; outline: 1px dashed transparent; }
.box.on { background: rgb(16 185 129 / .3); outline-color: rgb(16 185 129); }
.cmp { display: block; padding: 8px 16px; border: 0; border-radius: 6px; background: var(--h-text); color: var(--h-surface); font: 600 13px var(--h-sans); pointer-events: none; }
.tag, .pad { position: absolute; opacity: 0; font: 600 10px var(--h-mono); font-style: normal; transition: opacity .15s; pointer-events: none; }
.on .tag, .on .pad { opacity: 1; }
.tag { top: calc(100% + 26px); left: 50%; padding: 1px 6px; transform: translateX(-50%); border-radius: 4px; background: rgb(236 72 153); color: #fff; white-space: nowrap; }
.pad { color: rgb(5 150 105); }
.pad.t { top: -1px; left: 50%; transform: translateX(-50%); } .pad.l { left: 3px; top: 50%; transform: translateY(-50%); }
</style>
