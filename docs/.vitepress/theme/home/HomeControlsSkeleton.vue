<template>
  <div class="skeleton" role="status" aria-label="Loading controls" aria-busy="true">
    <div v-for="n in 4" :key="n" class="field" aria-hidden="true">
      <i class="label" />
      <i class="input" />
    </div>
  </div>
</template>

<style scoped>
/* Same columns as the story's controls row, so the real controls replace it in place. */
.skeleton { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0 12px; padding: 8px; }
.field { display: grid; gap: 10px; padding: 8px; }
.label, .input { display: block; border-radius: 6px; background: var(--h-chip); animation: pulse 1.4s ease-in-out infinite; }
.label { width: 30%; height: 12px; }
.input { height: 34px; border-radius: var(--h-radius-control); }
@keyframes pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .label, .input { animation: none; } }
</style>
