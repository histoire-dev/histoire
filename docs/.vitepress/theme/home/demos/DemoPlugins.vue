<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import brands from '../../../../../packages/histoire-shared/src/icons/brand-icons.json'
import carbon from '../../../../../packages/histoire-shared/src/icons/carbon-icons.json'

/** Official plugins offered by the sample marketplace; `icon` is the glyph name from each plugin's own metadata. */
const plugins = [
  { name: 'Accessibility', pkg: '@histoire/plugin-a11y', icon: 'list-checked', note: 'axe-core audits in the inspector' },
  { name: 'Designs', pkg: '@histoire/plugin-designs', icon: 'color-palette', note: 'Figma, images and iframes beside stories' },
  { name: 'Nuxt', pkg: '@histoire/plugin-nuxt', icon: 'logo-nuxt', note: 'Nuxt 3 and 4 configuration' },
  { name: 'Percy', pkg: '@histoire/plugin-percy', icon: 'logo-percy', note: 'Snapshots for static builds' },
]

/** Glyph collections the workbench itself ships (brand logos are 24 units, Carbon glyphs 32). */
const brandIcons = brands as Record<string, { body: string }>
const carbonIcons = carbon.icons as Record<string, { body: string }>

/**
 * Resolves a plugin icon name to its SVG body and size, like the workbench does.
 * @param name Icon name from the plugin metadata
 */
function iconOf(name: string) {
  const brand = brandIcons[name]
  if (brand) return { body: brand.body, size: 24 }
  return { body: carbonIcons[name]?.body ?? '', size: carbon.width }
}
/** Install state per plugin: idle, installing, installed. */
const state = ref<('idle' | 'busy' | 'done')[]>(plugins.map(() => 'idle'))

/** Pending install timers, cleared on unmount. */
const timers: ReturnType<typeof setTimeout>[] = []

/** Fakes an install so the button goes through its states. */
function install(i: number) {
  state.value[i] = 'busy'
  timers.push(setTimeout(() => (state.value[i] = 'done'), 1100))
}
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="demo">
    <p class="cap">
      For this project
    </p>
    <ul>
      <li v-for="(p, i) in plugins" :key="p.pkg">
        <span class="icon"><svg :viewBox="`0 0 ${iconOf(p.icon).size} ${iconOf(p.icon).size}`" width="18" height="18" aria-hidden="true" v-html="iconOf(p.icon).body" /></span>
        <span class="txt"><b>{{ p.name }}</b><small>{{ p.note }}</small></span>
        <button :class="state[i]" :disabled="state[i] !== 'idle'" @click="install(i)">
          {{ state[i] === 'idle' ? 'Install' : state[i] === 'busy' ? 'Installing…' : 'Installed' }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.demo { height: 340px; box-sizing: border-box; padding: 16px 18px; background: var(--h-surface); }
.cap { margin: 0 0 8px; font: 600 11px var(--h-mono); color: var(--h-muted); }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--h-border); }
.icon { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 8px; background: var(--h-accent-soft); color: var(--h-accent-text); font-weight: 700; }
.txt { display: flex; flex: 1; flex-direction: column; min-width: 0; }
b { color: var(--h-text); font-size: 13px; }
small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--h-muted); font-size: 11.5px; }
button { height: 28px; padding: 0 12px; border: 1px solid var(--h-border); border-radius: 8px; background: var(--h-surface); color: var(--h-text); font: 600 12px var(--h-sans); cursor: pointer; }
button.busy { color: var(--h-muted); }
button.done { border-color: transparent; background: var(--h-accent-soft); color: var(--h-accent-text); }
</style>
