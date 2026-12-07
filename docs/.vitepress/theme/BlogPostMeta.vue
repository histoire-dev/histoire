<script setup lang="ts">
import { useData } from 'vitepress'

const { frontmatter } = useData()

/** Formats the frontmatter ISO date as a readable, timezone-stable string. */
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div v-if="frontmatter.date" class="text-sm opacity-70 mb-4">
    {{ formatDate(String(frontmatter.date)) }}<template v-if="frontmatter.author">
      · {{ frontmatter.author }}
    </template>
  </div>
</template>
