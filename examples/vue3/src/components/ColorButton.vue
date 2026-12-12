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
    transition: filter 150ms ease, transform 100ms ease;
}

.btn:hover {
    filter: brightness(1.15);
}

.btn:active {
    filter: brightness(0.9);
    transform: translateY(1px);
}

.btn:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
    .btn {
        transition: none;
    }
}
</style>
