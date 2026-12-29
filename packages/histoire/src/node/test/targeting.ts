import type { ServerStory, ServerStoryFile } from '@histoire/shared'
import type { Context } from '../context.js'
import type { RunHistoireTestsOptions } from './types.js'

/** Functional and visual tests share the same catalog admission rule. */
export function isTestStoryFile(file: ServerStoryFile): file is ServerStoryFile & { story: ServerStory } {
  return !!file.story && !file.story.docsOnly && !file.excludeFromTests
}

/**
 * Restricts the stories handed to the browser collection when the run targets
 * a single story. Collecting the whole project for a one-variant dev run is
 * both slow and fragile: any unrelated broken story would fail the collection.
 * @param ctx The histoire context.
 * @param options The run options carrying the optional story filter.
 */
export function getTargetStoryFiles(ctx: Context, options: RunHistoireTestsOptions) {
  if (!options.storyId) {
    return ctx.storyFiles
  }

  return ctx.storyFiles.filter(file => file.story?.id === options.storyId || file.id === options.storyId)
}

/**
 * Formats warning when explicit filters produce no runnable story tests.
 * @param options The run options carrying the filters.
 */
export function formatNoMatchingTestsWarning(options: RunHistoireTestsOptions) {
  const filters = [
    options.storyId ? `storyId="${options.storyId}"` : null,
    options.variantId ? `variantId="${options.variantId}"` : null,
  ].filter(Boolean).join(', ')

  return `No histoire tests matched ${filters}. Skipping test run.`
}
