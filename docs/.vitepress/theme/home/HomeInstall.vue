<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

/** Package managers offered by the switch, with the install command each one runs. */
const managers = {
  pnpm: 'pnpm add -D histoire @histoire/plugin-vue',
  npm: 'npm install -D histoire @histoire/plugin-vue',
  yarn: 'yarn add -D histoire @histoire/plugin-vue',
  bun: 'bun add -D histoire @histoire/plugin-vue',
} as const
/** Selected package manager. */
const manager = ref<keyof typeof managers>('pnpm')
/** Command of the selected package manager, shown and copied. */
const command = computed(() => managers[manager.value])
/** Whether the last copy succeeded, shown as a short confirmation on the copy button. */
const copied = ref(false)
/** Pending timer that resets the confirmation. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Copies the command; without clipboard access the text is selected for a manual copy. */
async function copy(event: MouseEvent) {
  try {
    await navigator.clipboard.writeText(command.value)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1600)
  }
  catch {
    const line = (event.currentTarget as HTMLElement).closest('.install')?.querySelector('code')
    if (line) {
      getSelection()?.selectAllChildren(line)
    }
  }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="install">
    <span class="prompt" aria-hidden="true">$</span>
    <code>{{ command }}<i class="caret" aria-hidden="true" /></code>
    <div class="switch" role="group" aria-label="Package manager">
      <button v-for="(_, name) in managers" :key="name" type="button" :class="{ on: manager === name }" :aria-pressed="manager === name" @click="manager = name">
        {{ name }}
      </button>
    </div>
    <button class="copy" type="button" :aria-label="copied ? 'Copied' : 'Copy install command'" :title="copied ? 'Copied' : 'Copy'" @click="copy">
      <svg v-if="!copied" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
    </button>
  </div>
</template>

<style scoped>
.install { display: flex; align-items: center; gap: 14px; width: min(100%, 760px); min-height: 64px; margin: 88px auto 0; padding: 0 14px 0 22px; border: 1px solid var(--h-border); border-radius: 14px; background: var(--h-surface); text-align: left; }
.prompt { color: var(--h-accent-text); font: 700 18px var(--h-mono); }
code { flex: 1; min-width: 0; padding: 0; background: none; color: var(--h-text); font: 500 16px var(--h-mono); overflow-wrap: anywhere; }
/* Blinking block caret after the command, still when motion is reduced. */
.caret { display: inline-block; width: 9px; height: 19px; margin-left: 4px; vertical-align: text-bottom; border-radius: 2px; background: var(--h-accent); animation: blink 1.1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.switch { display: flex; flex: none; padding: 3px; border: 1px solid var(--h-border); border-radius: 9px; background: var(--h-home); }
.switch button { height: 26px; padding: 0 10px; border: 0; border-radius: 7px; background: none; color: var(--h-muted); font: 600 11px var(--h-mono); cursor: pointer; }
.switch button:hover { color: var(--h-text); }
.switch button.on { background: var(--h-chip); color: var(--h-text); }
.copy { display: grid; flex: none; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 9px; background: none; color: var(--h-muted); cursor: pointer; }
.copy:hover { background: var(--h-chip); color: var(--h-text); }
@media (max-width: 640px) { .install { flex-wrap: wrap; padding: 12px 14px; } .install code { flex-basis: calc(100% - 40px); } }
@media (prefers-reduced-motion: reduce) { .caret { animation: none; } }
</style>
