<script setup lang="ts">
import { HistoireControls, HistoirePreview, HistoireProvider } from '@histoire/vue'
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import HomeControlsSkeleton from './HomeControlsSkeleton.vue'
import { useDemoSession } from './useDemoSession'
import '@histoire/vue/style.css'

/** Story and variant of the demo book that owns the headline controls. */
const storyId = 'src-components-heroheadline-story-vue'
/** Real SDK session on the demo book: the controls below are the story's own custom controls. */
const { session } = useDemoSession({ storyId, variantId: `${storyId}-0` })

/** Headline settings as last read from the story's variant state. */
const settings = ref({ size: 64, weight: '700', font: 'display', tone: 'text' })
watchEffect((onCleanup) => {
  const live = session.value
  if (!live) {
    return
  }
  /** Copies the known, valid fields of the mirrored variant state into `settings`. */
  const read = () => {
    const value = live.getSnapshot().state?.value
    if (value && !Array.isArray(value)) {
      settings.value = { ...settings.value, ...Object.fromEntries(Object.entries(value).filter(([key]) => key in settings.value)) } as typeof settings.value
    }
  }
  read()
  onCleanup(live.subscribe(read))
})

/** Font stacks the story's `font` option maps to. */
const fonts: Record<string, string> = { display: 'var(--hd-font-display)', sans: 'var(--h-sans)', mono: '"IBM Plex Mono", var(--h-mono)' }
/** Inline style applied to the real headline. */
const titleStyle = computed(() => ({
  fontSize: `min(${settings.value.size}px, 11vw)`,
  fontWeight: settings.value.weight,
  fontFamily: fonts[settings.value.font] ?? fonts.display,
  color: settings.value.tone === 'accent' ? 'var(--h-accent-text)' : 'var(--h-text)',
}))

/** Headline element, measured to feed the size tag. */
const title = ref<HTMLElement>()
/** Rendered headline box, shown like the workbench measure tool does. */
const box = ref('')
/** Observes the headline box so the tag follows every control change. */
let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    box.value = `${Math.round(width)} × ${Math.round(height)}`
  })
  if (title.value) {
    observer.observe(title.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="headline">
    <div class="measure">
      <h1 ref="title" :style="titleStyle">
        A workbench for your components
      </h1>
      <span v-if="box" class="tag">{{ box }}</span>
    </div>
    <!-- The shell is always rendered and keeps the height of one row of controls, so nothing jumps when they arrive. -->
    <div class="shell">
      <HistoireProvider v-if="session" :session="session" class="controls">
        <!-- Controls need a mounted runtime to edit; the story renders nothing worth showing, so its preview stays hidden. -->
        <HistoirePreview class="runtime" />
        <HistoireControls :presets="false">
          <template #loading>
            <HomeControlsSkeleton />
          </template>
          <template #unavailable>
            <HomeControlsSkeleton />
          </template>
        </HistoireControls>
      </HistoireProvider>
      <HomeControlsSkeleton v-else />
    </div>
  </div>
</template>

<style scoped>
.headline { display: grid; justify-items: center; gap: 56px; }
/* Dashed outline and size tag copy the workbench measure tool. */
.measure { position: relative; max-width: 1000px; padding: 4px 12px; border: 1px dashed rgb(249 115 22 / .7); border-radius: 4px; background: rgb(249 115 22 / .06); }
.measure h1 { margin: 0; border: 0; padding: 0; line-height: 1.06; letter-spacing: -.035em; transition: color .2s; }
.tag { position: absolute; top: calc(100% + 10px); left: 50%; transform: translateX(-50%); padding: 2px 8px; border-radius: 4px; background: rgb(249 115 22); color: #fff; font: 700 10px var(--h-mono); white-space: nowrap; }
.runtime { position: absolute; width: 1px; height: 1px; overflow: hidden; opacity: 0; pointer-events: none; }
/* Card matching the workbench panels; min-height is one row of controls (86px editor, the control margin and paddings). */
.shell { width: min(100%, 880px); min-height: 114px; margin-top: 8px; padding: 6px 10px 0; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); box-shadow: var(--h-shadow-panel); box-sizing: border-box; text-align: left; }
/* The provider content is a flex row, which would shrink the controls to their content width. */
.shell :deep(.histoire-controls) { flex: 1; padding-bottom: 0; }
.controls { position: relative; }
</style>
