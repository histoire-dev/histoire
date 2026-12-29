import type { Context } from '../context.js'
import type { HistoireBrowserRunConfigOptions } from '../vitest-browser-config/run-config.js'
import { getHistoireBrowserRunConfig } from '../vitest-browser-config/run-config.js'

/** Definition discovery and assertions both need the real test runtime and a scoped harness. */
export async function getTestVitestConfig(ctx: Context, options: Omit<HistoireBrowserRunConfigOptions, 'collecting'> & { testStoryFiles: Context['storyFiles'] }) {
  return getHistoireBrowserRunConfig(ctx, { ...options, collecting: false })
}
