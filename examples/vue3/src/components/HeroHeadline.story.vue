<script lang="ts" setup>
/** Selectable headline fonts, keyed by the token the homepage maps to a font stack. */
const fonts = { display: 'Space Grotesk', sans: 'Manrope', mono: 'IBM Plex Mono' }
/** Selectable headline weights. */
const weights = { 500: '500', 600: '600', 700: '700' }
/** Selectable headline colors. */
const tones = { text: 'text', accent: 'accent' }

/** Initial headline settings; the docs homepage reads them back from the session to style its real title. */
function initState() {
  return { size: 64, weight: '700', font: 'display', tone: 'text' }
}
</script>

<template>
  <Story :meta="{ wrapper: false }" title="HeroHeadline">
    <Variant title="default" :init-state="initState" auto-props-disabled>
      <template #default="{ state }">
        <div class="example-stage">
          <p class="example-output">
            {{ state }}
          </p>
        </div>
      </template>
      <template #controls="{ state }">
        <!-- The controls frame renders this markup as is, so a grid gives a horizontal layout. -->
        <div class="hero-controls">
          <HstSlider v-model="state.size" :min="32" :max="96" title="size" />
          <HstSelect v-model="state.weight" :options="weights" title="weight" />
          <HstSelect v-model="state.font" :options="fonts" title="font" />
          <HstSelect v-model="state.tone" :options="tones" title="color" />
        </div>
      </template>
    </Variant>
  </Story>
</template>

<style>
/* One row of equal columns; the empty nodes the controls leave beside each editor must not take a column. */
.hero-controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0 12px; }
.hero-controls > :empty { display: none; }
</style>
