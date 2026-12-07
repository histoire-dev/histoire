<script setup lang="ts">
import { withBase } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { highlight } from './highlight'

/** Frameworks with the file name and the same story written in each syntax. */
const frameworks = {
  Vue: { file: 'BaseButton.story.vue', code: `<script setup>
import BaseButton from './BaseButton.vue'
<\/script>

<template>
  <Story title="BaseButton">
    <Variant title="playground">
      <BaseButton color="green">
        Click me
      </BaseButton>
    </Variant>
  </Story>
</template>` },
  React: { file: 'BaseButton.story.tsx', code: `import { Story, Variant } from '@histoire/plugin-react'
import { BaseButton } from './BaseButton'

export default function BaseButtonStory() {
  return (
    <Story title="BaseButton">
      <Variant title="playground">
        <BaseButton color="green">
          Click me
        </BaseButton>
      </Variant>
    </Story>
  )
}` },
  Svelte: { file: 'BaseButton.story.svelte', code: `<script>
  import BaseButton from './BaseButton.svelte'
  export let Hst
<\/script>

<Hst.Story title="BaseButton">
  <Hst.Variant title="playground">
    <BaseButton color="green">
      Click me
    </BaseButton>
  </Hst.Variant>
</Hst.Story>` },
} as const
type Framework = keyof typeof frameworks

/** Selected framework tab. */
const framework = ref<Framework>('Vue')

/** Containers the SDK mounts its surfaces into. */
const previewEl = ref<HTMLElement | null>(null)
const controlsEl = ref<HTMLElement | null>(null)
/** Connection state: the live pane stays a plain link when the book cannot be reached. */
const status = ref<'loading' | 'ready' | 'failed'>('loading')

/** Story and variant of the demo book rendered live. */
const storyId = 'src-components-basebutton-story-vue'
/** Tears down mounted surfaces and the session; set once the session exists. */
let dispose: (() => Promise<void>) | undefined
/** Watches the docs color scheme class. */
let observer: MutationObserver | undefined
/** Set when the component unmounts, so pending async setup stops and cleans up. */
let unmounted = false

onMounted(async () => {
  /** Session created by this mount, disposed on any early exit. */
  let session: Awaited<ReturnType<typeof import('@histoire/sdk')['createHistoireSession']>> | undefined
  try {
    // Loaded on the client only: the SDK is not needed to render the page.
    const { createHistoireSession } = await import('@histoire/sdk')
    if (unmounted) {
      return
    }
    session = createHistoireSession({ url: new URL(withBase('/demo/'), location.origin).href })
    await session.connect()
    if (unmounted) {
      await session.dispose().catch(() => {})
      return
    }
    await session.selection.select({ storyId, variantId: `${storyId}-0` })
    if (unmounted || !previewEl.value || !controlsEl.value) {
      await session.dispose().catch(() => {})
      return
    }
    const live = session
    const preview = live.mount(previewEl.value, { surface: 'preview', padding: 24 })
    const controls = live.mount(controlsEl.value, { surface: 'controls' })
    dispose = async () => {
      await Promise.allSettled([preview.unmount(), controls.unmount()])
      await live.dispose()
    }
    /** Whether the docs are in dark mode. */
    const dark = () => document.documentElement.classList.contains('dark')
    /** Pushes the docs color scheme into the demo book. */
    const sync = () => live.settings.update({ colorScheme: dark() ? 'dark' : 'light', backgroundColor: dark() ? '#16171b' : '#ffffff' }).catch(() => {})
    observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    await Promise.all([preview.ready, controls.ready])
    if (unmounted) {
      return
    }
    await sync()
    status.value = 'ready'
  }
  catch {
    // Release a half-opened session, unless unmount already disposes it.
    if (!dispose) {
      await session?.dispose().catch(() => {})
    }
    status.value = 'failed'
  }
})
onBeforeUnmount(() => {
  unmounted = true
  observer?.disconnect()
  void dispose?.().catch(() => {})
})
</script>

<template>
  <section class="story">
    <div class="intro">
      <p class="eyebrow">
        STORIES
      </p>
      <h2>Write it in your framework</h2>
      <p>
        A story is a file that renders a component in one or more variants. Add controls to change its props, and Histoire runs it with your own Vite config. The canvas and controls here are the real demo, mounted with <a :href="withBase('/reference/sdk')"><code>@histoire/sdk</code></a>.
      </p>
    </div>

    <div class="pair">
      <div class="code">
        <div class="tabs">
          <button v-for="(_, name) in frameworks" :key="name" type="button" :aria-pressed="framework === name" :class="{ on: framework === name }" @click="framework = name">
            {{ name }}
          </button>
          <span class="file">{{ frameworks[framework].file }}</span>
        </div>
        <pre><code v-html="highlight(frameworks[framework].code)" /></pre>
      </div>

      <div class="live">
        <p class="cap">
          playground
        </p>
        <div ref="previewEl" class="frame" />
        <div ref="controlsEl" class="controls" />
        <p v-if="status !== 'ready'" class="state">
          <template v-if="status === 'loading'">
            Loading the demo…
          </template>
          <a v-else :href="withBase('/demo/')" target="_self">Open the demo →</a>
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story { display: grid; gap: 36px; max-width: 1400px; margin: 0 auto; padding: 96px 24px 0; }
@media (min-width: 1000px) { .story { grid-template-columns: 340px minmax(0, 1fr); gap: 56px; align-items: center; } }
.eyebrow { margin: 0 0 12px; font: 600 12px var(--h-mono); letter-spacing: .08em; color: var(--h-accent-text); }
h2 { margin: 0 0 14px; border: 0; padding: 0; color: var(--h-text); font-size: clamp(28px, 4vw, 40px); line-height: 1.12; letter-spacing: -.025em; font-weight: 800; }
.intro p:last-child { margin: 0; line-height: 1.65; font-size: 17px; color: var(--h-muted); }
.intro a { color: var(--h-accent-text); text-decoration: none; }
.intro a:hover code { background: var(--h-accent-soft); }
.intro code { padding: 1px 5px; border-radius: 4px; background: var(--h-chip); color: var(--h-text); font-size: 14px; }
.pair { display: grid; gap: 16px; }
@media (min-width: 760px) { .pair { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } }
.code { display: flex; flex-direction: column; }
.code pre { flex: 1; }
.code, .live { overflow: hidden; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); box-shadow: var(--h-shadow-panel); }
.tabs { display: flex; align-items: center; gap: 2px; padding: 8px 10px; border-bottom: 1px solid var(--h-border); background: var(--h-chip); }
.tabs button { padding: 4px 12px; border: 0; border-radius: var(--h-radius-control); background: none; color: var(--h-muted); font: 600 12px var(--h-sans); cursor: pointer; }
.tabs .on { background: var(--h-surface); color: var(--h-text); box-shadow: 0 1px 2px rgb(0 0 0 / .12); }
.file { margin-left: auto; font: 11px var(--h-mono); color: var(--h-muted); }
pre { margin: 0; padding: 18px 20px; min-height: 300px; overflow-x: auto; background: none; font: 12.5px/1.75 var(--h-mono); color: var(--h-body); }
code { background: none; padding: 0; color: inherit; font: inherit; }
.live { position: relative; display: flex; flex-direction: column; background: var(--h-canvas); }
.cap { margin: 14px 16px 8px; font: 500 11px var(--h-mono); color: var(--h-accent-text); }
.frame { flex: none; height: 180px; margin: 0 16px; overflow: hidden; border: 2px solid var(--h-accent); border-radius: var(--h-radius-control); background: var(--h-surface); }
.controls { flex: none; height: 300px; margin-top: 16px; border-top: 1px solid var(--h-border); background: var(--h-surface); }
.frame :deep(iframe), .controls :deep(iframe) { display: block; width: 100%; height: 100%; border: 0; }
.state { position: absolute; inset: auto 0 12px; margin: 0; text-align: center; font: 12px var(--h-mono); color: var(--h-muted); }
.state a { color: var(--h-accent-text); font-weight: 600; text-decoration: none; }
</style>
