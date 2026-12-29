import type { PreviewStoryCallback } from '@histoire/shared'
import type { ViteDevServer } from 'vite'
import type { Context } from '../context.js'
import { createServer } from 'node:http'
import { setFramePurpose } from '@histoire/shared'
import connect from 'connect'
import pc from 'picocolors'
import sirv from 'sirv'
import { useCollectStories } from '../collect/index.js'
import { normalizeNodeBase } from '../deploy/base.js'
import { closeOwnedServer, listenOwnedServer } from '../runtime/hosting/listener.js'
import { hasProjectVitest } from '../util/has-vitest.js'

/**
 * Collects every story of the project.
 *
 * Two strategies: a real browser run (opt-in, needs Vitest installed) or the
 * hybrid vite-node execution. The collection server is left open in both cases:
 * `@vitejs/plugin-vue` is re-pointed at it for the whole bundle build, so the
 * caller closes it only once the build is over.
 */
export async function collectStories(ctx: Context, server: ViteDevServer) {
  const shouldUseBrowserCollection = ctx.config.test?.buildCollection === 'browser'
    && hasProjectVitest(ctx.root)

  if (ctx.config.test?.buildCollection === 'browser' && !shouldUseBrowserCollection) {
    console.warn(pc.yellow('Vitest is not installed in this project, falling back to hybrid build-time story collection.'))
  }

  if (shouldUseBrowserCollection) {
    const { collectStoriesBrowser } = await import('../story-collection/index.js')
    await collectStoriesBrowser(ctx)
    return
  }

  const { executeStoryFile, destroy: destroyCollectStories } = useCollectStories({
    server,
    throws: true,
  }, ctx)
  try {
    await Promise.all(ctx.storyFiles.map(storyFile => executeStoryFile(storyFile)))
  }
  finally { await destroyCollectStories() }
}

/**
 * Serves the built output and invokes the plugin `previewStory` callbacks once
 * per variant (screenshot plugins and the like).
 */
export async function renderPreviewStories(ctx: Context, previewStoryCallbacks: PreviewStoryCallback[], outputRoot = ctx.config.outDir) {
  if (!previewStoryCallbacks.length) {
    return
  }

  // The build still owns the output. Standalone hosting can only acquire it
  // once plugin writes finish and the final capture identity is published.
  const base = normalizeNodeBase(ctx.resolvedViteConfig.base ?? '/')
  const server = createServer(connect().use(base, sirv(outputRoot, { dev: true })))
  try {
    const origin = await listenOwnedServer(server, 0, '127.0.0.1')
    const baseUrl = new URL(base, origin)
    for (const storyFile of ctx.storyFiles) {
      const story = storyFile.story
      if (!story) continue
      for (const variant of story.variants) {
        const sandboxUrl = new URL('__sandbox.html', baseUrl)
        sandboxUrl.searchParams.append('storyId', story.id)
        sandboxUrl.searchParams.append('variantId', variant.id)
        // Capture documents are automation: no frame plugins, unchanged defaults.
        setFramePurpose(sandboxUrl, 'automation')
        const url = sandboxUrl.href
        for (const fn of previewStoryCallbacks) {
          await fn({
            file: storyFile.path,
            ...(storyFile.excludeFromTests ? { excludeFromTests: true } : {}),
            story,
            variant,
            url,
          })
        }
      }
    }
  }
  finally { await closeOwnedServer(server) }
}
