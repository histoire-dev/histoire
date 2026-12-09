<script setup lang="ts">
// Same wireframe logo as the dev proxy's startup screen (@histoire/dev-proxy), shown while the demo loads.
import { blueprintMark } from '../../../../packages/histoire-dev-proxy/src/client/mark'
</script>

<template>
  <div class="boot" role="status" aria-label="Loading the demo" aria-busy="true">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <span class="mark-wrap" v-html="blueprintMark" />
    <h2>Histoire</h2>
    <p>Starting</p>
  </div>
</template>

<style scoped>
.boot { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; background: var(--h-canvas); text-align: center; }
.boot :deep(.mark) { width: 140px; height: 140px; margin-bottom: 24px; overflow: visible; }
/* Dashes march along the sheets and the zap, as on the startup screen. */
.boot :deep(.mark rect), .boot :deep(.mark path) { fill: transparent; stroke: var(--h-accent); stroke-width: 4; stroke-dasharray: 14 10; animation: mark-march 1.2s linear infinite; }
@keyframes mark-march { to { stroke-dashoffset: -24; } }
h2 { margin: 0; padding: 0; border: 0; color: var(--h-text); font: 600 30px/1.2 var(--h-sans); letter-spacing: -1px; }
/* "Starting" shimmers through a clipped gradient. */
p { margin: 10px 0 0; font-size: 14px; line-height: 1.5; background: linear-gradient(90deg, var(--h-muted) 35%, var(--h-text) 50%, var(--h-muted) 65%) 0 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: status-shimmer 2s linear infinite; }
@keyframes status-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .boot :deep(.mark rect), .boot :deep(.mark path), p { animation: none; } }
</style>
