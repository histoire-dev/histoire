import type { ViteDevServer } from 'vite'
import type { Context } from '../context.js'
import { isAbsolute, join, resolve } from 'pathe'
import { getContextRegistry } from '../runtime/registry.js'
import { NOOP_ID } from './index.js'

/** Select only the setup used by this runtime, including split configurations. */
function configuredSetup(ctx: Context | undefined, isServer: boolean) {
  const setup = ctx?.config.setupFile
  if (typeof setup === 'string') {
    return setup
  }
  const target = isServer ? 'server' : 'browser'
  return setup && target in setup ? setup[target] : undefined
}

/** A missing configured file must never fall through to native package resolution. */
export async function resolveSetup<T>(ctx: Context | undefined, isServer: boolean, resolveFile: (path: string) => Promise<T>) {
  const configured = configuredSetup(ctx, isServer)
  if (!configured || !ctx) {
    return NOOP_ID
  }
  const file = resolve(ctx.root, configured)
  const resolved = await resolveFile(file)
  if (!resolved) {
    throw new Error(`Cannot resolve Histoire setup file "${file}"`)
  }
  return resolved
}

/** Watch possible files before the first successful resolution, then include Vite's actual ID. */
export function watchCollectionSetup(ctx: Context, server: ViteDevServer, watcher: ViteDevServer['watcher']) {
  const file = configuredSetup(ctx, true)
  if (!file) {
    return
  }
  const paths = new Set<string>()
  /** Also match Vite's extension search when the configured file does not exist yet. */
  function addCandidates(base: string) {
    paths.add(base)
    for (const extension of server.config.resolve.extensions) {
      paths.add(base + extension)
      paths.add(join(base, `index${extension}`))
    }
  }
  addCandidates(resolve(ctx.root, file))
  // Vite tries leading slashes relative to its root as well as filesystem paths.
  if (file.startsWith('/')) {
    addCandidates(join(server.config.root, file))
  }
  // The client already watches its root. Only register additional external files.
  const external = [...paths].filter(path => !path.startsWith(`${server.config.root}/`))
  if (external.length) {
    watcher.add(external)
  }
  const stop = getContextRegistry(ctx).events.on('collectionSetupResolved', (id) => {
    const path = id.split('?')[0]
    if (isAbsolute(path) && !paths.has(path)) {
      paths.add(path)
      watcher.add(path)
    }
  })
  return { paths, stop }
}
