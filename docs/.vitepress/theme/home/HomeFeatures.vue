<script setup lang="ts">
import type { Component } from 'vue'
import { withBase } from 'vitepress'
import DemoA11y from './demos/DemoA11y.vue'
import DemoEmbed from './demos/DemoEmbed.vue'
import DemoMeasure from './demos/DemoMeasure.vue'
import DemoPlugins from './demos/DemoPlugins.vue'
import DemoSearch from './demos/DemoSearch.vue'
import DemoTests from './demos/DemoTests.vue'
import DemoThread from './demos/DemoThread.vue'

/** One bento tile: copy, link and the small live demo that stands for the feature. */
interface Tile { title: string, text: string, link: string, demo: Component, span: 2 | 3 }

const tiles: Tile[] = [
  { title: 'Hand a comment to your agent', text: 'Pin a comment on the canvas and send it to your coding agent. You approve its plans and permissions, and a built-in MCP server lets your other agents read your stories and capture screenshots.', link: '/guide/ui-comments', demo: DemoThread, span: 3 },
  { title: 'Tests with real mocks', text: 'Vitest runs inside the story iframe, with <code>vi.mock</code>. Run it from the workbench, the terminal or CI.', link: '/guide/testing', demo: DemoTests, span: 3 },
  { title: 'A marketplace of plugins', text: 'Install official and community plugins from the workbench, or write your own.', link: '/guide/plugins/marketplace', demo: DemoPlugins, span: 2 },
  { title: 'Accessibility audits', text: 'axe-core results next to the variant, in the inspector and in <code>histoire test</code>.', link: '/guide/plugins/a11y', demo: DemoA11y, span: 2 },
  { title: 'Embeds and an SDK', text: 'Put a variant or your whole Histoire site on another page, or build your own interface with the SDK.', link: '/guide/embedding', demo: DemoEmbed, span: 2 },
  { title: 'Measure size and spacing', text: 'Hover a variant to see its dimensions, padding and margins. Click to lock a measurement and compare it.', link: '/guide/ui-shell', demo: DemoMeasure, span: 3 },
  { title: 'Search stories and docs', text: 'Find any story or documentation page from the home page or with Ctrl/⌘ K.', link: '/guide/ui-navigation', demo: DemoSearch, span: 3 },
]
</script>

<template>
  <section class="features">
    <p class="eyebrow">
      FEATURES
    </p>
    <h2>Also included</h2>
    <div class="grid">
      <article v-for="t in tiles" :key="t.title" class="tile" :class="`s${t.span}`">
        <div class="copy">
          <h3>{{ t.title }}</h3>
          <p><span v-html="t.text" /> <a :href="withBase(t.link)">Learn more →</a></p>
        </div>
        <div class="shot">
          <component :is="t.demo" />
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.features { max-width: 1400px; margin: 0 auto; padding: 120px 24px 0; text-align: center; }
.features h2 { margin: 0 0 40px; }
.grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px; text-align: left; }
.tile { display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; grid-column: span 6; overflow: hidden; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); transition: border-color .2s, box-shadow .2s; }
.tile:hover { border-color: var(--h-accent); box-shadow: var(--h-shadow-panel); }
@media (min-width: 900px) { .s2 { grid-column: span 2; } .s3 { grid-column: span 3; } }
@media (min-width: 640px) and (max-width: 899px) { .s2 { grid-column: span 3; } }
.copy { padding: 24px 24px 18px; }
h3 { margin: 0 0 8px; border: 0; padding: 0; color: var(--h-text); font-size: 20px; line-height: 1.25; letter-spacing: -.01em; }
p { margin: 0; line-height: 1.6; color: var(--h-muted); }
.copy :deep(code) { padding: 1px 5px; border-radius: 4px; background: var(--h-chip); color: var(--h-text); font: 12.5px var(--h-mono); }
.copy a { color: var(--h-accent-text); font-weight: 700; text-decoration: none; white-space: nowrap; }
.shot { display: flex; flex: 1; overflow: hidden; border-top: 1px solid var(--h-border); }
.shot > :deep(*) { flex: 1; min-width: 0; }
</style>
