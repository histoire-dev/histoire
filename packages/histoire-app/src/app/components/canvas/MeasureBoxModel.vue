<script setup lang="ts">
import type { HistoireElementCorners, HistoireElementSpacing } from '@histoire/shared'
import type { MeasureBox, MeasureScale } from './measure-box-model.js'
import { computed } from 'vue'
import { boxModelLayers, cornerRadius } from './measure-box-model.js'

const props = defineProps<{
  /** Element border box in client pixels. */
  box: MeasureBox
  /** Computed padding in frame CSS pixels. */
  padding: HistoireElementSpacing
  /** Computed margin in frame CSS pixels. */
  margin: HistoireElementSpacing
  /** Computed border widths in frame CSS pixels. */
  border: HistoireElementSpacing
  /** Computed corner radii in frame CSS pixels. */
  radius: HistoireElementCorners
  /** Frame-to-client scale per axis. */
  scale: MeasureScale
}>()

/** Nested margin, border, padding and content boxes in client pixels. */
const layers = computed(() => boxModelLayers(props.box, props.margin, props.border, props.padding, props.scale))

/** One ring as a box whose CSS border widths are the gap to the inner box, so it tints the area without covering content. */
function ringStyle(outer: MeasureBox, inner: MeasureBox, radius?: string) {
  return {
    left: `${outer.left}px`,
    top: `${outer.top}px`,
    width: `${outer.width}px`,
    height: `${outer.height}px`,
    borderWidth: [inner.top - outer.top, outer.left + outer.width - inner.left - inner.width, outer.top + outer.height - inner.top - inner.height, inner.left - outer.left].map(value => `${value}px`).join(' '),
    borderRadius: radius,
  }
}

const marginStyle = computed(() => ringStyle(layers.value.margin, layers.value.border))
const borderStyle = computed(() => ringStyle(layers.value.border, layers.value.padding, cornerRadius(props.radius, props.scale)))
const paddingStyle = computed(() => ringStyle(layers.value.padding, layers.value.content))
</script>

<template>
  <div class="margin htw:fixed htw:z-[25] htw:box-border htw:border-solid htw:pointer-events-none htw:[border-color:rgb(var(--histoire-measure-margin-rgb)_/_.25)]" :style="marginStyle" />
  <div class="border htw:fixed htw:z-[25] htw:box-border htw:border-solid htw:pointer-events-none htw:[border-color:rgb(var(--histoire-measure-border-rgb)_/_.35)]" :style="borderStyle" />
  <div class="padding htw:fixed htw:z-[25] htw:box-border htw:border-solid htw:pointer-events-none htw:[border-color:rgb(var(--histoire-measure-padding-rgb)_/_.3)]" :style="paddingStyle" />
</template>
