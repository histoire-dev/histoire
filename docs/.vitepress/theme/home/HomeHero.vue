<script setup lang="ts">
import { useRouter, withBase } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { data as posts } from '../../../blog/posts.data.js'
import HomeBoot from './HomeBoot.vue'
import HomeFloaters from './HomeFloaters.vue'
import HomeHeadline from './HomeHeadline.vue'
import HomeInstall from './HomeInstall.vue'

/** False until the demo workbench has rendered a story; drives the startup screen shown over the iframe. */
const loaded = ref(false)
/** Iframe element, polled for readiness once its document has loaded. */
const frame = ref<HTMLIFrameElement>()
/** Pending readiness poll. */
let poll: ReturnType<typeof setInterval> | undefined

/** True once the workbench inside the (same-origin) iframe has a story sandbox with rendered content. */
function workbenchReady() {
  try {
    const doc = frame.value?.contentDocument
    if (!doc?.querySelector('.histoire-provider')) return false
    return [...doc.querySelectorAll('iframe')].some(f => f.contentDocument?.readyState === 'complete' && (f.contentDocument.body?.children.length ?? 0) > 0)
  }
  catch {
    // Cross-origin or detached frame: nothing to wait for.
    return true
  }
}

/** Waits for the workbench to render (8s cap) before fading the startup screen out. */
function waitForWorkbench() {
  clearInterval(poll)
  const started = Date.now()
  poll = setInterval(() => {
    if (workbenchReady() || Date.now() - started > 8000) {
      clearInterval(poll)
      loaded.value = true
    }
  }, 100)
}

/** Newest blog post, linked under the demo. */
const latest = posts[0]

/** Formats an ISO date as a readable, timezone-stable string. */
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

/** Story opened in the embedded demo workbench. */
const story = 'src-components-basebutton-story-vue'
/** Embedded demo address, with the first variant selected. */
const demoSrc = withBase(`/demo/index.html#/story/${story}?variantId=${story}-0`)

/** Targets of the keyboard shortcuts shown on the buttons. */
const gettingStarted = withBase('/guide/getting-started')
const demo = withBase('/demo/')
/** Router, for in-app navigation on the Enter shortcut. */
const router = useRouter()

/** Enter opens the guide and D opens the demo, unless a modifier is held or something interactive has focus. */
function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented || target?.closest('input, textarea, select, button, a, summary, [contenteditable]')) {
    return
  }
  if (event.key === 'Enter') {
    void router.go(gettingStarted)
  }
  else if (event.key.toLowerCase() === 'd') {
    location.assign(demo)
  }
}
// The prerendered iframe may have loaded before hydration, so start polling on mount instead of relying on `load`.
onMounted(() => {
  waitForWorkbench()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearInterval(poll)
})
</script>

<template>
  <section class="hero">
    <HomeFloaters />
    <img class="logo" :src="withBase('/logo.svg')" alt="Histoire" width="72" height="72">
    <HomeHeadline />
    <p class="lead">
      Write stories, tweak props, test with Vitest, review visual changes and work with AI agents. For Vue, React and Svelte, on top of Vite.
    </p>
    <HomeInstall />
    <div class="actions">
      <a class="cta-main" :href="gettingStarted">Get started <kbd>↵</kbd></a>
      <a class="cta-alt" :href="demo" target="_self">Open the demo <kbd>D</kbd></a>
    </div>
    <div class="stage">
      <div class="window">
        <div class="bar">
          <i /><i /><i />
          <span class="url">localhost:6006</span>
          <a :href="withBase('/demo/')" target="_self">Open full screen ↗</a>
        </div>
        <div class="frame">
          <iframe ref="frame" :src="demoSrc" title="Histoire demo workbench" loading="lazy" />
          <Transition name="boot-fade">
            <HomeBoot v-if="!loaded" />
          </Transition>
        </div>
      </div>
    </div>
    <a v-if="latest" class="latest" :href="withBase(latest.url)">
      <span class="text">
        <span class="meta">Latest post · {{ formatDate(latest.date) }}</span>
        <span class="title">{{ latest.title }}</span>
        <span v-if="latest.description" class="desc">{{ latest.description }}</span>
      </span>
      <span class="read">Read post ↗</span>
    </a>
  </section>
</template>

<style scoped>
.hero { position: relative; max-width: 1400px; margin: 0 auto; padding: 96px 24px 0; text-align: center; }
/* Dotted canvas behind the title, fading out before the demo window. */
.hero::before { content: ''; position: absolute; inset: 0 0 auto; height: 640px; background-image: radial-gradient(var(--h-border) 1px, transparent 1px); background-size: 22px 22px; -webkit-mask-image: radial-gradient(70% 90% at 50% 30%, #000, transparent); mask-image: radial-gradient(70% 90% at 50% 30%, #000, transparent); pointer-events: none; }
.hero > :not(.floaters) { position: relative; z-index: 1; }
/* Floaters sit above every text row and the headline (3), and their container ignores pointer events itself, so hovers are not blocked. */
.hero > .floaters { z-index: 4; }
/* The headline controls open dropdowns over the text rows below them, so it stacks above its later siblings. */
.hero > .headline { z-index: 3; }
.logo { display: block; width: 72px; height: 72px; margin: 0 auto 36px; }
.latest { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin: 96px auto 0; padding: 24px 28px; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); text-align: left; text-decoration: none; transition: border-color .2s; }
.latest:hover { border-color: var(--h-accent); text-decoration: none; }
.latest .text { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.latest .meta { color: var(--h-muted); font: 500 12px var(--h-mono); }
.latest .title { color: var(--h-text); font: 700 24px/1.15 var(--hd-font-display); letter-spacing: -.02em; }
.latest .desc { max-width: 760px; color: var(--h-muted); font-size: 14px; line-height: 1.6; }
.latest .read { flex: none; display: inline-flex; align-items: center; min-height: 40px; padding: 0 18px; border: 1px solid var(--h-border); border-radius: var(--h-radius-button); background: var(--h-chip); color: var(--h-text); font: 600 14px var(--h-sans); }
.latest:hover .read { background: var(--h-accent); border-color: var(--h-accent); color: var(--h-on-accent); }
@media (max-width: 640px) { .latest { flex-direction: column; align-items: flex-start; } }
.lead { max-width: 680px; margin: 44px auto 0; font-size: 18px; line-height: 1.6; color: var(--h-muted); }
.actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: 20px; }
/* Keycap hint inside the buttons; the shortcut itself is handled on the window. */
.actions kbd { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 6px; background: rgb(0 0 0 / .18); font: 700 11px var(--h-mono); opacity: .9; }
.cta-alt kbd { background: var(--h-chip); color: var(--h-muted); }
.stage { position: relative; margin: 120px auto 0; }
.stage::before { content: ''; position: absolute; inset: -40px 5% auto; height: 70%; z-index: 0; pointer-events: none; background: radial-gradient(50% 60% at 50% 40%, var(--h-accent-soft), transparent 75%); filter: blur(30px); }
.window { position: relative; z-index: 1; overflow: hidden; border: 1px solid var(--h-border); border-radius: 28px; background: var(--h-surface); box-shadow: var(--h-shadow-panel), 0 40px 120px -40px rgb(16 185 129 / .35); }
.bar { display: flex; align-items: center; gap: 6px; padding: 0 14px; height: 38px; border-bottom: 1px solid var(--h-border); background: var(--h-chip); }
.bar i { width: 10px; height: 10px; border-radius: 50%; background: var(--h-border); }
.url { flex: 1; margin: 0 12px; padding: 3px 12px; border-radius: 6px; background: var(--h-surface); font: 12px var(--h-mono); color: var(--h-muted); text-align: center; }
.bar a { font: 600 12px var(--h-sans); color: var(--h-accent-text); text-decoration: none; }
.frame { position: relative; }
.boot-fade-leave-active { transition: opacity .4s ease-out; }
.boot-fade-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .boot-fade-leave-active { transition: none; } }
iframe { display: block; width: 100%; height: min(680px, 78vh); min-height: 460px; border: 0; background: var(--h-canvas); }
</style>
