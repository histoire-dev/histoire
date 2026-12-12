<script lang="ts" setup>
defineProps({
  bgcolorselect: {
    type: String,
    default: null,
  },
  txtcolorselect: {
    type: String,
    default: null,
  },
})
</script>

<template>
  <button
    :style="{ background: bgcolorselect, color: txtcolorselect }"
    class="htw-px-2 htw-py-1 htw-rounded-sm btn"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn {
  cursor: pointer;
}

/* Tint the selected background even when it is pure black or white. */
.btn:hover {
  box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 16%, transparent);
}

.btn:active {
  box-shadow: inset 0 0 0 100vmax color-mix(in srgb, currentColor 28%, transparent);
}
</style>
