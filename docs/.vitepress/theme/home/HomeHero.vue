<script setup lang="ts">
import { withBase } from 'vitepress'
import { onBeforeUnmount, ref } from 'vue'
import HomeFloaters from './HomeFloaters.vue'

/** Story opened in the embedded demo workbench. */
const story = 'src-components-basebutton-story-vue'
/** Embedded demo address, with the first variant selected. */
const demoSrc = withBase(`/demo/index.html#/story/${story}?variantId=${story}-0`)

/** Command shown in the install snippet and copied by its button. */
const command = 'pnpm add -D histoire @histoire/plugin-vue'
/** Button label: flips after a copy attempt, with a manual fallback when the clipboard is unavailable. */
const label = ref('Copy')
/** Pending timer that resets the label. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Copies the install command to the clipboard and resets the label shortly after. */
async function copy() {
  try {
    await navigator.clipboard.writeText(command)
    label.value = 'Copied'
  }
  catch {
    label.value = 'Press Ctrl C'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (label.value = 'Copy'), 1600)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section class="hero">
    <HomeFloaters />
    <p class="badge">
      1.0 beta · <a :href="withBase('/blog/since-beta-1')">What's new</a>
    </p>
    <h1>A workbench for your components</h1>
    <p class="lead">
      Write stories, tweak props, test with Vitest, review visual changes and work with AI agents. For Vue, React and Svelte, on top of Vite.
    </p>
    <div class="actions">
      <a class="cta-main" :href="withBase('/guide/getting-started')">Get started</a>
      <a class="cta-alt" :href="withBase('/demo/')" target="_self">Open the demo</a>
      <button class="install" type="button" aria-label="Copy install command" @click="copy">
        <code>{{ command }}</code>
        <b>{{ label }}</b>
      </button>
    </div>
    <div class="stage">
      <div class="window">
        <div class="bar">
          <i /><i /><i />
          <span class="url">localhost:6006</span>
          <a :href="withBase('/demo/')" target="_self">Open full screen ↗</a>
        </div>
        <iframe :src="demoSrc" title="Histoire demo workbench" loading="lazy" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; max-width: 1400px; margin: 0 auto; padding: 72px 24px 24px; text-align: center; }
/* Dotted canvas behind the title, fading out before the demo window. */
.hero::before { content: ''; position: absolute; inset: 0 0 auto; height: 640px; background-image: radial-gradient(var(--h-border) 1px, transparent 1px); background-size: 22px 22px; -webkit-mask-image: radial-gradient(70% 90% at 50% 30%, #000, transparent); mask-image: radial-gradient(70% 90% at 50% 30%, #000, transparent); pointer-events: none; }
.hero > :not(.floaters) { position: relative; z-index: 1; }
.badge { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 20px; padding: 5px 12px; border: 1px solid var(--h-border); border-radius: 999px; background: var(--h-surface); font: 500 12px var(--h-mono); color: var(--h-muted); }
.badge a { color: var(--h-accent-text); font-weight: 600; text-decoration: none; }
h1 { max-width: 900px; margin: 0 auto; border: 0; padding: 0; color: var(--h-text); font-size: clamp(36px, 5.6vw, 64px); line-height: 1.06; font-weight: 800; letter-spacing: -.035em; }
.lead { max-width: 680px; margin: 22px auto 0; font-size: 18px; line-height: 1.6; color: var(--h-muted); }
.actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: 30px; }
.install { min-height: 40px; max-width: 100%; padding: 8px 18px; padding: 0 18px; border-radius: var(--h-radius-button); font: 600 14px var(--h-sans); display: inline-flex; align-items: center; gap: 10px; cursor: pointer; text-align: left; }
.install { border: 1px solid var(--h-border); background: var(--h-chip); color: var(--h-text); }
.install code { padding: 0; background: none; font: 12.5px var(--h-mono); color: inherit; white-space: normal; word-break: break-word; }
.install b { flex: none; font-size: 11px; color: var(--h-muted); }
.stage { position: relative; margin: 56px auto 0; max-width: 1280px; perspective: 1600px; }
.stage::before { content: ''; position: absolute; inset: -40px 5% auto; height: 70%; z-index: 0; pointer-events: none; background: radial-gradient(50% 60% at 50% 40%, var(--h-accent-soft), transparent 75%); filter: blur(30px); }
.window { position: relative; z-index: 1; overflow: hidden; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); box-shadow: var(--h-shadow-panel), 0 40px 120px -40px rgb(16 185 129 / .35); transform: rotateX(5deg) scale(.97); transform-origin: 50% 0; transition: transform .6s cubic-bezier(.2, .8, .2, 1); }
.stage:hover .window, .stage:focus-within .window { transform: none; }
.bar { display: flex; align-items: center; gap: 6px; padding: 0 14px; height: 38px; border-bottom: 1px solid var(--h-border); background: var(--h-chip); }
.bar i { width: 10px; height: 10px; border-radius: 50%; background: var(--h-border); }
.url { flex: 1; margin: 0 12px; padding: 3px 12px; border-radius: 6px; background: var(--h-surface); font: 12px var(--h-mono); color: var(--h-muted); text-align: center; }
.bar a { font: 600 12px var(--h-sans); color: var(--h-accent-text); text-decoration: none; }
iframe { display: block; width: 100%; height: min(680px, 78vh); min-height: 460px; border: 0; background: var(--h-canvas); }
@media (prefers-reduced-motion: reduce) { .window { transform: none; } }
</style>
