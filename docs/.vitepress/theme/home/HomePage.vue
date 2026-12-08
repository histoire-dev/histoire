<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import HomeColophon from './HomeColophon.vue'
import HomeFeatures from './HomeFeatures.vue'
import HomeHero from './HomeHero.vue'
import HomeMatrix from './HomeMatrix.vue'
import HomeStory from './HomeStory.vue'
import HomeTeam from './HomeTeam.vue'
import HomeVisual from './HomeVisual.vue'

/** Marks the page so the site chrome (nav, footer) picks up the home palette, and clears it on leave. */
onMounted(() => document.documentElement.classList.add('histoire-home'))
onBeforeUnmount(() => document.documentElement.classList.remove('histoire-home'))
</script>

<template>
  <div class="home">
    <HomeHero />
    <HomeStory />
    <HomeMatrix />
    <HomeVisual />
    <HomeFeatures />
    <HomeColophon />
    <HomeTeam />
  </div>
</template>

<style>
/* Same tokens as the Histoire workbench (histoire-app style/tokens.pcss), so the page looks like the product. */
.home,
html.histoire-home {
  --h-home: rgb(247 247 248);
  --h-canvas: rgb(241 241 243);
  --h-surface: rgb(255 255 255);
  --h-border: rgb(228 228 231);
  --h-chip: rgb(244 244 245);
  --h-input: rgb(250 250 250);
  --h-text: rgb(24 24 27);
  --h-body: rgb(63 63 70);
  --h-muted: rgb(95 99 112);
  /* Emerald 700: 5.5:1 against white text, and 4.9:1+ as text on the light surfaces. */
  --h-accent: rgb(4 120 87);
  --h-accent-soft: rgb(236 253 245);
  --h-accent-text: rgb(6 95 70);
  --h-on-accent: #fff;
  --h-danger: rgb(220 38 38);
  --hl-tag: var(--h-accent-text);
  --hl-str: rgb(217 119 6);
  --hl-kw: rgb(124 58 237);
  --hl-attr: var(--h-body);
  --h-radius-control: 7px;
  --h-radius-button: 9px;
  --h-radius-panel: 16px;
  --h-shadow-panel: 0 16px 48px rgb(24 24 27 / 12%);
  --h-sans: 'Manrope', system-ui, sans-serif;
  --h-mono: 'JetBrains Mono', ui-monospace, monospace;
  --vp-c-bg: var(--h-home);
  --vp-c-bg-alt: var(--h-surface);
  --vp-c-bg-elv: var(--h-surface);
  --vp-c-gutter: var(--h-border);
  --vp-c-divider: var(--h-border);
  --vp-nav-bg-color: var(--h-home);
  /* The docs nav/fade paint the page canvas; on the home page that is the home surface. */
  --hd-canvas: var(--h-home);
}
.home {
  background: var(--h-home);
  color: var(--h-body);
  font-family: var(--h-sans);
  overflow: hidden;
}
.dark .home,
html.dark.histoire-home {
  --h-home: rgb(13 14 17);
  --h-canvas: rgb(13 14 17);
  --h-surface: rgb(22 23 27);
  --h-border: rgb(38 40 45);
  --h-chip: rgb(32 34 39);
  --h-input: rgb(15 16 19);
  --h-text: rgb(230 231 234);
  --h-body: rgb(180 184 192);
  --h-muted: rgb(138 142 151);
  --h-accent: rgb(52 211 153);
  --h-accent-soft: rgb(52 211 153 / 14%);
  --h-accent-text: rgb(167 243 208);
  --h-on-accent: rgb(6 30 20);
  --h-danger: rgb(248 113 113);
  --h-shadow-panel: 0 16px 48px rgb(0 0 0 / 32%);
  --hl-str: rgb(251 191 36);
  --hl-kw: rgb(167 139 250);
}
.home .eyebrow { margin: 0 0 12px; font: 600 12px var(--h-mono); letter-spacing: .08em; color: var(--h-accent-text); }
/* Shared section title; sections only override the margin (and size) they need. */
.home section h2 { margin: 0; border: 0; padding: 0; color: var(--h-text); font-size: clamp(28px, 4vw, 40px); line-height: 1.12; letter-spacing: -.025em; font-weight: 800; }
/* Shared call-to-action buttons: filled primary and outlined secondary. */
.home .cta-main, .home .cta-alt { display: inline-flex; align-items: center; gap: 10px; height: 40px; padding: 0 18px; border-radius: var(--h-radius-button); font: 600 14px var(--h-sans); text-decoration: none; cursor: pointer; }
.home .cta-main { border: 0; background: var(--h-accent); color: var(--h-on-accent) !important; }
.home .cta-main:hover { filter: brightness(1.08); }
.home .cta-alt { border: 1px solid var(--h-border); background: var(--h-surface); color: var(--h-text) !important; }
.home .cta-alt:hover { background: var(--h-chip); }
.home .hl-tag { color: var(--hl-tag); font-style: normal; }
.home .hl-str { color: var(--hl-str); font-style: normal; }
.home .hl-kw { color: var(--hl-kw); font-style: normal; }
.home .hl-attr { color: var(--hl-attr); font-style: normal; }
</style>
