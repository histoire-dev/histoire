<script setup lang="ts">
import { BuiltinIcon, HstButton } from '@histoire/controls/vue'
import { useHistoireContext } from '@histoire/vue/internal'
import { ref } from 'vue'
import AgentLogo from '../../agents/AgentLogo.vue'
import BasePopover from '../../base/popover/BasePopover.vue'
import { useMenuKeyboard } from '../../base/use-menu-keyboard.js'

/** One prompt menu row. */
export interface PromptMenuItem {
  /** Value emitted on pick. */
  id: string
  /** Visible text. */
  label: string
  /** Agent row: registry logo URL, or bundled bot glyph when empty. */
  logo?: { icon?: string }
  /** Current choice of a radio menu. */
  checked?: boolean
}

const props = defineProps<{
  /** Trigger owning menu focus and position. */
  anchor: HTMLElement | null
  /** Accessible menu name. */
  label: string
  /** Rows. */
  items: readonly PromptMenuItem[]
}>()
const emit = defineEmits<{
  /** Row picked. */
  pick: [id: string]
  /** Menu dismissed without a pick. */
  close: []
}>()
// Mounted only while open so closed triggers need no workbench context.
const context = useHistoireContext()
const popover = ref<InstanceType<typeof BasePopover>>()
defineExpose({
  /** Mounted panel for pointer travel measurements. */
  get panel() { return popover.value?.panel },
})
const { navigate } = useMenuKeyboard({ close: () => emit('close'), anchor: () => props.anchor })

/** Return to the owning row after a pick or left-arrow dismissal. */
function back(value?: string): void {
  props.anchor?.focus({ preventScroll: true })
  if (value !== undefined) emit('pick', value)
  else emit('close')
}
</script>

<template>
  <BasePopover ref="popover" open :anchor="anchor" :label="label" role="menu" side="right" class="htw:overscroll-contain" :width="220" :overlay-target="context.overlay.value ?? context.root.value" @keydown="navigate" @keydown.left.stop.prevent="back()" @update:open="emit('close')">
    <HstButton v-for="item in items" :key="item.id" color="flat" type="button" role="menuitemradio" tabindex="-1" :aria-checked="Boolean(item.checked)" class="htw:flex htw:min-w-0 htw:items-center htw:justify-start htw:gap-2 htw:px-2 htw:py-1.5 htw:text-body htw:text-left htw:text-[12px] htw:aria-checked:font-semibold" @click="back(item.id)">
      <AgentLogo v-if="item.logo" class="htw:shrink-0 htw:text-agent" :icon="item.logo.icon" :size="16" />
      <span class="htw:min-w-0 htw:wrap-anywhere">{{ item.label }}</span>
      <BuiltinIcon v-if="item.checked" class="htw:ml-auto htw:shrink-0 htw:text-agent-text" icon="checkmark" :size="14" />
    </HstButton>
  </BasePopover>
</template>
