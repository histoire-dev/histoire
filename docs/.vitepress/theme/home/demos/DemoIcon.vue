<script setup lang="ts">
import { computed } from 'vue'
import { getHistoireIcon } from '../../../../../packages/histoire-shared/src/icons/index.ts'

/** Carbon glyph rendered from the same bundled icon data as the workbench `BuiltinIcon`. */
const props = withDefaults(defineProps<{
  /** Glyph name, e.g. `checkmark-filled`. */
  icon: string
  /** Square size in pixels. */
  size?: number
}>(), { size: 16 })

/** Resolved glyph data, or undefined for an unknown name. */
const glyph = computed(() => getHistoireIcon(props.icon))
</script>

<template>
  <svg v-if="glyph" :width="size" :height="size" :viewBox="`0 0 ${glyph.width ?? 32} ${glyph.height ?? 32}`" fill="currentColor" aria-hidden="true" focusable="false" style="flex: none" v-html="glyph.body" />
</template>
