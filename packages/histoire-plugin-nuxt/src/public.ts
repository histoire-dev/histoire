import type { Plugin, ResolvedConfig } from 'vite'
import { existsSync } from 'node:fs'
import { cp, lstat } from 'node:fs/promises'
import { resolve } from 'node:path'
import sirv from 'sirv'

/** Vite handles the project public directory. Nitro normally serves the remaining layers. */
export function layerAssetsPlugin(layers: string[]): Plugin {
  let config: ResolvedConfig
  return {
    name: 'histoire-nuxt:layer-assets',
    configResolved(resolved) {
      config = resolved
    },
    configureServer(server) {
      if (!config.publicDir || !layers.length) return
      // Register before Vite's HTML fallback, checking project files first.
      for (const dir of [config.publicDir, ...layers]) {
        server.middlewares.use(config.base, sirv(dir, { dev: true, extensions: [] }))
      }
    },
    async writeBundle({ dir }) {
      if (!dir || !config.publicDir || !config.build.copyPublicDir) return
      // Keep emitted assets and higher-priority layers when paths overlap.
      for (const layer of layers) {
        if (!existsSync(layer)) continue
        await cp(layer, resolve(config.root, dir), {
          recursive: true,
          force: false,
          filter: async source => !(await lstat(source)).isSymbolicLink(),
        })
      }
    },
  }
}
