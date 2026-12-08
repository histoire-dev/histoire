<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()

/** Formats the frontmatter ISO date as a readable, timezone-stable string. */
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <template v-if="frontmatter.date">
    <div class="blog-meta-row">
      <a :href="withBase('/blog/')" class="blog-back">
        <Icon icon="carbon:arrow-left" />
        Blog
      </a>
      <div class="blog-meta text-sm opacity-70">
        {{ formatDate(String(frontmatter.date)) }}<template v-if="frontmatter.author">
          · {{ frontmatter.author }}
        </template>
      </div>
    </div>
  </template>
</template>

<style scoped>
/* Back button on the left, date and author on the right of the same row. */
.blog-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 16px 0 20px; /* top 28px card padding + 16px = the 44px left inset */
}

.blog-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px 0 10px;
  border: 1px solid var(--hd-border);
  border-radius: var(--hd-radius-control);
  background: var(--hd-chip);
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: background .15s, color .15s;
}

.blog-back:hover {
  background: var(--hd-surface);
  color: var(--vp-c-text-1);
  text-decoration: none;
}
</style>
