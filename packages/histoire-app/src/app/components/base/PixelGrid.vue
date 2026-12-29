<script setup lang="ts">
defineProps<{
  /** Screen pixels per source pixel. */
  zoom: number
  /** Logical content bounds for frames with extra space around the variant. */
  bounds?: { width: number, height: number }
  /** Logical distance from the frame edge to the content origin. */
  padding?: number
}>()
</script>

<template>
  <!-- Repeat within one gradient so fractional zoom never rounds each tile separately. -->
  <div
    v-if="zoom > 10"
    aria-hidden="true"
    class="htw:absolute htw:inset-0 htw:pointer-events-none htw:text-[#808080] htw:opacity-35 htw:shadow-[inset_0_0_0_1px_currentColor] htw:[background-image:repeating-linear-gradient(to_right,currentColor_0_1px,transparent_1px_var(--pixel-size)),repeating-linear-gradient(to_bottom,currentColor_0_1px,transparent_1px_var(--pixel-size))]"
    :style="{
      '--pixel-size': `${zoom}px`,
      'inset': padding ? `${padding * zoom}px` : undefined,
      'width': bounds ? `${bounds.width * zoom}px` : undefined,
      'height': bounds ? `${bounds.height * zoom}px` : undefined,
    }"
  />
</template>
