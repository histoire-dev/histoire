<script setup lang="ts">
import { data as posts } from '../../blog/posts.data.js'

/** Formats an ISO date as a readable, timezone-stable string. */
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <ul class="blog-list">
    <li v-for="post in posts" :key="post.url">
      <a :href="post.url" class="blog-card">
        <span class="blog-date">{{ formatDate(post.date) }}</span>
        <span class="blog-title">{{ post.title }}</span>
        <span v-if="post.description" class="blog-description">{{ post.description }}</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.blog-list {
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.blog-list li {
  margin: 0;
}

.blog-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.2s;
}

.blog-card:hover {
  border-color: var(--vp-c-brand-1);
  /* The global docs-link hover underline would underline the whole card. */
  text-decoration: none;
}

.blog-date {
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.blog-title {
  font-family: var(--hd-font-display);
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -.025em;
  color: var(--vp-c-text-1);
}

.blog-description {
  color: var(--vp-c-text-2);
  line-height: 1.6;
}
</style>
