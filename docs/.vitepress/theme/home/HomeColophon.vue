<script setup lang="ts">
import { withBase } from 'vitepress'

/** Frameworks listed in the stack row, each linking to its getting started guide. */
const frameworks = [
  { name: 'Vue', logo: '/vue.svg', link: '/guide/vue3/getting-started', note: 'Vue 3, Nuxt, Quasar' },
  { name: 'React', logo: '/react.svg', link: '/guide/react/getting-started', note: 'React 18 and 19' },
  { name: 'Svelte', logo: '/svelte.svg', link: '/guide/svelte3/getting-started', note: 'Svelte 4, 5 and SvelteKit' },
]
</script>

<template>
  <section class="rest">
    <div class="stack">
      <p class="eyebrow">
        FRAMEWORKS
      </p>
      <h2>Vue, React and Svelte</h2>
      <div class="row">
        <a v-for="f in frameworks" :key="f.name" :href="withBase(f.link)">
          <img :src="withBase(f.logo)" :alt="`${f.name} logo`">
          <span><strong>{{ f.name }}</strong>{{ f.note }}</span>
        </a>
      </div>
    </div>

    <div class="terminal">
      <img :src="withBase('/blog/since-beta-1/cli-banner.png')" alt="The startup banner and the dev console panel" loading="lazy">
      <div>
        <p class="eyebrow">
          DEV CONSOLE
        </p>
        <h2>A dev console in your terminal</h2>
        <p class="sub">
          <code>histoire dev</code> keeps logs, requests, stories and test results in an interactive panel.
        </p>
        <a :href="withBase('/guide/getting-started#dev-console')">Explore the dev console →</a>
      </div>
    </div>

    <div class="end">
      <h2>Try Histoire in your project</h2>
      <div class="actions">
        <a class="cta-main" :href="withBase('/guide/getting-started')">Get started</a>
        <a class="cta-alt" :href="withBase('/guide/migration')">Upgrade guide</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rest { max-width: 1400px; margin: 0 auto; padding: 88px 24px 0; }
.stack { text-align: center; }
.row { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-top: 32px; }
.row a { display: flex; align-items: center; gap: 16px; padding: 22px; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: var(--h-surface); color: var(--h-muted); text-align: left; text-decoration: none; transition: border-color .2s, transform .2s; }
.row a:hover { border-color: var(--h-accent); transform: translateY(-2px); }
.row img { width: 40px; height: 40px; }
.row strong { display: block; margin-bottom: 2px; color: var(--h-text); font-size: 17px; }
.terminal { display: grid; gap: 32px; align-items: center; margin-top: 96px; }
@media (min-width: 1000px) { .terminal { grid-template-columns: 1.5fr 1fr; gap: 56px; } }
.terminal img { width: 100%; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); box-shadow: var(--h-shadow-panel); }
.sub { margin: 14px 0 18px; line-height: 1.65; color: var(--h-muted); font-size: 17px; }
.terminal a { color: var(--h-accent-text); font-weight: 700; text-decoration: none; }
.end { margin-top: 96px; padding: 64px 24px; border: 1px solid var(--h-border); border-radius: var(--h-radius-panel); background: radial-gradient(60% 120% at 50% 0%, var(--h-accent-soft), transparent 70%), var(--h-surface); text-align: center; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 26px; }
</style>
