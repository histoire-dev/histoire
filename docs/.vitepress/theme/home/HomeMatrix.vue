<script setup lang="ts">
/** Matrix axes: rows are sizes, columns are colors, as in the workbench props matrix. */
const sizes = ['small', 'medium', 'large'] as const
const colors = ['primary', 'danger', 'subtle'] as const
</script>

<template>
  <section class="matrix">
    <div class="intro">
      <p class="eyebrow">
        PROPS MATRIX
      </p>
      <h2>Every combination of two props</h2>
      <p>
        Pick two props and Histoire renders every combination side by side.
      </p>
    </div>
    <div class="grid">
      <span class="corner">size / color</span>
      <span v-for="c in colors" :key="c" class="axis">{{ c }}</span>
      <template v-for="s in sizes" :key="s">
        <span class="axis row">{{ s }}</span>
        <div v-for="c in colors" :key="c" class="cell" role="img" :aria-label="`${s} ${c} button`">
          <span class="b" :class="[`v-${c}`, s]">Button</span>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.matrix { display: grid; gap: 40px; align-items: center; max-width: 1400px; margin: 0 auto; padding: 96px 24px 0; }
@media (min-width: 1000px) { .matrix { grid-template-columns: 340px minmax(0, 1fr); gap: 56px; } }
.intro h2 { margin: 0 0 14px; }
.intro p:last-child { margin: 0; line-height: 1.65; font-size: 17px; color: var(--h-muted); }
.grid { display: grid; grid-template-columns: 76px repeat(3, minmax(108px, 1fr)); gap: 8px; padding: 12px; overflow-x: auto; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-canvas); box-shadow: var(--h-shadow-panel); }
/* Wider padding once the grid has room; below that the grid scrolls inside its frame rather than clipping buttons. */
@media (min-width: 640px) { .grid { padding: 18px; grid-template-columns: 90px repeat(3, minmax(108px, 1fr)); } }
.corner, .axis { font: 500 11px var(--h-mono); color: var(--h-muted); align-self: center; }
.axis { text-align: center; } .axis.row { text-align: left; }
.cell { position: relative; display: grid; place-items: center; min-height: 84px; padding: 8px; border: 1px solid var(--h-border); border-radius: var(--h-radius-control); background: var(--h-surface); }
.b { padding: 7px 12px; border-radius: var(--h-radius-control); font: 600 12px var(--h-sans); }
.b.small { padding: 3px 8px; font-size: 10px; } .b.large { padding: 11px 18px; font-size: 15px; }
.b.v-primary { background: var(--h-accent); color: var(--h-on-accent); }
.b.v-danger { background: var(--h-danger); color: #fff; }
.b.v-subtle { background: var(--h-chip); color: var(--h-text); border: 1px solid var(--h-border); }
</style>
