<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { highlight } from '../highlight'
import DemoIcon from './DemoIcon.vue'

/** The three formats of the embed dialog. */
const formats = {
  Iframe: '<iframe\n  src="https://books.example.com/stories/__embed.html?view=embed&amp;storyId=buttons&amp;variantId=primary&amp;panels=controls"\n  style="width:100%;height:600px;border:0"\n></iframe>',
  JavaScript: 'const session = createHistoireSession({ url })\nawait session.connect()\nsession.mount(el, {\n  surface: \'explorer\',\n  presentation: { type: \'embed\', scope: \'variant\' },\n})',
  Vue: '<HistoireProvider :session="session">\n  <HistoireEmbed scope="story" :panels="[\'controls\']" />\n</HistoireProvider>',
} as const
/** Selected snippet format. */
const tab = ref<keyof typeof formats>('Iframe')
/** Button label: flips after a copy attempt, with a manual fallback when the clipboard is unavailable. */
const label = ref('Copy')
/** Pending timer that resets the label. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Copies the selected snippet and flips the label for a moment. */
async function copy() {
  try {
    await navigator.clipboard.writeText(formats[tab.value])
    label.value = 'Copied'
  }
  catch {
    label.value = 'Press Ctrl C'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (label.value = 'Copy'), 1400)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="demo">
    <div class="tabs">
      <button v-for="(_, t) in formats" :key="t" :class="{ on: tab === t }" type="button" :aria-pressed="tab === t" @click="tab = t">
        {{ t }}
      </button>
    </div>
    <div class="code">
      <pre><code v-html="highlight(formats[tab])" /></pre>
      <button class="copy" type="button" @click="copy">
        <DemoIcon :icon="label === 'Copied' ? 'checkmark' : 'copy'" :size="12" />{{ label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.demo { position: relative; height: 340px; box-sizing: border-box; padding: 16px 18px; background: var(--h-surface); }
.tabs { display: inline-flex; padding: 3px; border-radius: 9px; background: var(--h-chip); }
.tabs button { padding: 4px 12px; border: 0; border-radius: 7px; background: none; color: var(--h-muted); font: 600 12px var(--h-sans); cursor: pointer; }
.tabs .on { background: var(--h-surface); color: var(--h-text); box-shadow: 0 1px 2px rgb(0 0 0 / .12); }
pre { --hl-tag: #6ee7b7; --hl-str: #fbbf24; --hl-kw: #a78bfa; --hl-attr: #93c5fd; margin: 0; padding: 12px 64px 12px 12px; min-height: 190px; overflow: auto; white-space: pre-wrap; word-break: break-all; border-radius: 10px; background: rgb(14 15 18); color: rgb(209 213 219); font: 11.5px/1.6 var(--h-mono); }
.code { position: relative; margin-top: 12px; }
.copy { display: inline-flex; align-items: center; gap: 5px; position: absolute; top: 8px; right: 8px; height: 24px; padding: 0 10px; border: 1px solid rgb(255 255 255 / .14); border-radius: 6px; background: rgb(255 255 255 / .06); color: rgb(209 213 219); font: 600 11px var(--h-sans); cursor: pointer; }
.copy:hover { background: rgb(255 255 255 / .12); }
code { padding: 0; background: none; color: inherit; font: inherit; }
</style>
