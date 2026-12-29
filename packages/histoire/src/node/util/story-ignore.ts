import type { Context } from '../context.js'
import micromatch from 'micromatch'
import { relative, resolve } from 'pathe'
import { isPathWithinRoot } from '../runtime/content/files.js'
import { getProjectCacheDir, getProjectTempDir } from './temp-paths.js'

/** Shares source admission and directory pruning across both filesystem watchers. */
export function createStoryIgnore(ctx: Context) {
  const temporary = getProjectTempDir(ctx.root)
  // Persistent optimizer caches (see vite/optimizer-cache.ts) are as large.
  const cache = getProjectCacheDir(ctx.root)
  const patterns = ctx.config.storyIgnored.map(pattern => resolve(ctx.root, pattern))
  return (file: string) => {
    const absolute = resolve(ctx.root, file)
    // Old and concurrent runs can contain gigabytes of optimizer output.
    // Prune the directory itself; generated stories register through addStory.
    return isPathWithinRoot(temporary, absolute) || isPathWithinRoot(cache, absolute) || patterns.some(pattern => micromatch.isMatch(absolute, pattern))
  }
}

/**
 * Keep generated plugin sources live without crawling one-shot specs and
 * optimizer output each time a test run writes or removes thousands of files.
 */
export function createRunOutputIgnore(ctx: Context) {
  const temporary = getProjectTempDir(ctx.root)
  const cache = getProjectCacheDir(ctx.root)
  const specDirectories = new Set(['collect', 'test-collection', 'tests'])
  return (file: string) => {
    const absolute = resolve(ctx.root, file)
    if (!isPathWithinRoot(temporary, absolute)) return isPathWithinRoot(cache, absolute)
    // Match exact segments so plugins/vite stays visible beside the Vite cache.
    const [kind, , directory] = relative(temporary, absolute).split('/')
    return specDirectories.has(kind) || directory === 'vite'
  }
}
