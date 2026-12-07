<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

/** Rectangle in viewport pixels. */
interface Rect { x: number, y: number, w: number, h: number }

/** Space kept around the zoomed image, in pixels. */
const MARGIN = 24
/** Fraction of the remaining distance covered each frame (higher is snappier). */
const LERP_FACTOR = 0.4
/** Remaining distance, in pixels, under which the animation snaps to its target. */
const EPSILON = 0.5

/** Image currently shown full size, if any. */
const zoomed = ref<{ src: string, alt: string } | null>(null)
/** Animated rectangle of the zoomed image. */
const rect = reactive<Rect>({ x: 0, y: 0, w: 0, h: 0 })
/** Backdrop opacity, derived from how far the image travelled. */
const backdrop = ref(0)
/** Whether the overlay is animating back to the source image. */
const closing = ref(false)

/** Source image element, hidden while its zoomed copy is displayed. */
let source: HTMLImageElement | null = null
/** Rectangle of the source image, which the closing animation returns to. */
let origin: Rect = { x: 0, y: 0, w: 0, h: 0 }
/** Rectangle the opening animation converges to. */
let target: Rect = { x: 0, y: 0, w: 0, h: 0 }
/** Pending animation frame id. */
let frame = 0

/** Linear interpolation between two numbers. */
function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

/** Largest rectangle with the image's aspect ratio that fits the viewport, centered. */
function fitRect(image: HTMLImageElement): Rect {
  const maxW = window.innerWidth - MARGIN * 2
  const maxH = window.innerHeight - MARGIN * 2
  const ratio = image.naturalWidth / image.naturalHeight || 1
  const w = Math.min(maxW, maxH * ratio)
  const h = w / ratio
  return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h }
}

/** Moves the rectangle toward a goal each frame; resolves when it has settled. */
function animateTo(goal: Rect, onDone?: () => void) {
  cancelAnimationFrame(frame)
  const total = Math.hypot(target.x - origin.x, target.y - origin.y, target.w - origin.w, target.h - origin.h) || 1
  const step = () => {
    rect.x = lerp(rect.x, goal.x, LERP_FACTOR)
    rect.y = lerp(rect.y, goal.y, LERP_FACTOR)
    rect.w = lerp(rect.w, goal.w, LERP_FACTOR)
    rect.h = lerp(rect.h, goal.h, LERP_FACTOR)
    const remaining = Math.hypot(goal.x - rect.x, goal.y - rect.y, goal.w - rect.w, goal.h - rect.h)
    // Backdrop follows the image's progress between the source and the full size rectangle.
    const fromOrigin = Math.hypot(rect.x - origin.x, rect.y - origin.y, rect.w - origin.w, rect.h - origin.h)
    backdrop.value = Math.min(1, fromOrigin / total)
    if (remaining > EPSILON) {
      frame = requestAnimationFrame(step)
      return
    }
    Object.assign(rect, goal)
    backdrop.value = goal === target ? 1 : 0
    onDone?.()
  }
  frame = requestAnimationFrame(step)
}

/** Opens documentation images (not linked ones) with a zoom from their position. */
function open(image: HTMLImageElement) {
  const bounds = image.getBoundingClientRect()
  source = image
  origin = { x: bounds.x, y: bounds.y, w: bounds.width, h: bounds.height }
  target = fitRect(image)
  Object.assign(rect, origin)
  closing.value = false
  zoomed.value = { src: image.currentSrc || image.src, alt: image.alt }
  image.style.visibility = 'hidden'
  animateTo(target)
}

/** Zooms back to the source image, then removes the overlay. */
function close() {
  if (!zoomed.value || closing.value) return
  closing.value = true
  // The page may have scrolled while zoomed, so aim at the image's current position.
  if (source) {
    const bounds = source.getBoundingClientRect()
    origin = { x: bounds.x, y: bounds.y, w: bounds.width, h: bounds.height }
  }
  animateTo(origin, () => {
    if (source) source.style.visibility = ''
    source = null
    zoomed.value = null
    closing.value = false
  })
}

/** Handles clicks on documentation images. */
function onDocumentClick(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof HTMLImageElement) || !target.closest('.vp-doc') || target.closest('a') || zoomed.value) return
  open(target)
}

/** Closes the overlay with Escape. */
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  if (source) source.style.visibility = ''
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="zoomed"
      class="image-zoom"
      role="dialog"
      aria-modal="true"
      :aria-label="zoomed.alt || 'Image'"
      :style="{ backgroundColor: `rgb(0 0 0 / ${0.8 * backdrop})` }"
      @click="close"
    >
      <img
        :src="zoomed.src"
        :alt="zoomed.alt"
        :style="{ left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` }"
      >
    </div>
  </Teleport>
</template>

<style scoped>
.image-zoom {
  position: fixed;
  inset: 0;
  z-index: 100;
  cursor: zoom-out;
}

.image-zoom img {
  position: absolute;
  border-radius: 8px;
}
</style>
