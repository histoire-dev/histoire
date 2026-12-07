import { createContentLoader } from 'vitepress'

/**
 * Lists blog posts (every markdown file in this folder except the index),
 * newest first, for the blog index page.
 */
export default createContentLoader('blog/*.md', {
  transform(rawPosts) {
    return rawPosts
      .filter((post) => post.url !== '/blog/')
      .map((post) => ({
        url: post.url,
        title: post.frontmatter.title,
        description: post.frontmatter.description,
        date: String(post.frontmatter.date),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
})
