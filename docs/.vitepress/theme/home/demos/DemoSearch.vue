<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

/** Stories and docs pages of the sample book. */
const items = [
  { title: 'BaseButton', kind: 'story' },
  { title: 'Controls', kind: 'story' },
  { title: 'Responsive', kind: 'story' },
  { title: 'Tailwind', kind: 'story' },
  { title: 'Introduction', kind: 'docs' },
  { title: 'Markdown docs', kind: 'docs' },
  { title: 'Workbench matrix', kind: 'story' },
  { title: 'Dark mode', kind: 'story' },
]
/** Search text typed by the visitor. */
const query = ref('')
/** Shortcut label; set after mount from the platform so SSR and hydration match. */
const shortcut = ref('Ctrl K')
onMounted(() => {
  if (/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)) {
    shortcut.value = '⌘K'
  }
})
/** Items whose title contains the query, case-insensitive. */
const results = computed(() => items.filter(i => i.title.toLowerCase().includes(query.value.trim().toLowerCase())).slice(0, 6))
/** Splits a title around the match so the match can be emphasized: `[before, match, after]`. */
function parts(title: string) {
  const q = query.value.trim().toLowerCase()
  const at = q ? title.toLowerCase().indexOf(q) : -1
  return at < 0 ? [title, '', ''] : [title.slice(0, at), title.slice(at, at + q.length), title.slice(at + q.length)]
}
</script>

<template>
  <div class="demo">
    <label class="field"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg><input v-model="query" placeholder="Search stories and docs" aria-label="Search"><kbd>{{ shortcut }}</kbd></label>
    <ul>
      <li v-for="r in results" :key="r.title">
        <span>{{ parts(r.title)[0] }}<mark>{{ parts(r.title)[1] }}</mark>{{ parts(r.title)[2] }}</span><em>{{ r.kind }}</em>
      </li>
      <li v-if="!results.length" class="none">
        No matches
      </li>
    </ul>
  </div>
</template>

<style scoped>
.demo { height: 340px; box-sizing: border-box; padding: 18px; background: var(--h-surface); }
.field { display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 10px; border: 1px solid var(--h-accent); border-radius: 9px; background: var(--h-input); outline: 3px solid var(--h-accent-soft); color: var(--h-muted); }
input { flex: 1; min-width: 0; border: 0; background: none; color: var(--h-text); font: 13px var(--h-sans); outline: 0; }
kbd { padding: 1px 6px; border: 1px solid var(--h-border); border-radius: 5px; font: 10px var(--h-mono); }
ul { margin: 12px 0 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 8px; color: var(--h-text); font-size: 13px; }
li:first-child { background: var(--h-chip); }
mark { background: var(--h-accent-soft); color: var(--h-accent-text); border-radius: 2px; }
em { font: 11px var(--h-mono); font-style: normal; color: var(--h-muted); }
.none { color: var(--h-muted); }
</style>
