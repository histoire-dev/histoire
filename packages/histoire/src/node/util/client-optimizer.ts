import type { DevEnvironment } from 'vite'
import { init, parse } from 'es-module-lexer'
import { isHistoireModuleVersionUrl } from '../vite/module-version.js'
import { debugVitestBrowser } from './browser-debug.js'

/** Vite methods used here, across Histoire's and the consumer's Vite installs. */
type ClientEnvironment = Pick<DevEnvironment, 'depsOptimizer' | 'transformRequest' | 'waitForRequestsIdle'>

/** Warm runtime imports; collection may also prepare user-owned literal imports before browser dispatch. */
export async function warmClientModules(client: ClientEnvironment, entries: string[], dynamicRoot?: string, skipOptimizedDependencies = false): Promise<ReadonlyMap<string, readonly string[]>> {
  await init
  const visited = new Set<string>()
  const graph = new Map<string, readonly string[]>()
  /** Root stories are admitted separately because generated harness loaders use dynamic imports. */
  async function warm(url: string): Promise<void> {
    if (visited.has(url) || !url.startsWith('/')) return
    // Vitest 5 prebundles its runner. Its optimized modules already have
    // browser-ready imports and need no further traversal from generated specs.
    if (skipOptimizedDependencies && client.depsOptimizer?.isOptimizedDepUrl(url)) return
    visited.add(url)
    try {
      const module = await client.transformRequest(url.replace('/@id/__x00__', '\0'))
      if (!module) return
      // Warmup only needs module specifiers. Registration safety analysis
      // still runs separately when deciding whether a story can be skipped.
      const [specifiers] = parse(module.code)
      const staticImports: string[] = []
      const dynamicImports: string[] = []
      for (const { n: name, d: dynamic } of specifiers) {
        if (!name) continue
        if (dynamic === -1) staticImports.push(name)
        else if (dynamic >= 0) dynamicImports.push(name)
      }
      graph.set(url, staticImports)
      // A scan can miss interop discovered when a story's onMounted import
      // loads. Prepare those literal edges before opening tester documents;
      // framework/app lazy UI stays outside this user-root traversal.
      const file = url.startsWith('/@fs/') ? decodeURI(url.slice('/@fs/'.length)) : undefined
      // Optimizer output lives beneath the user's root, but its lazy framework
      // branches are not user-authored import edges and must stay cold.
      const userModule = dynamicRoot && !url.includes('/node_modules/') && !url.includes('/.histoire/cache/') && (file ? [file, `/${file}`].some(path => path.startsWith(`${dynamicRoot}/`)) : !url.startsWith('/@'))
      const imports = url.includes('virtual:$histoire-') || userModule ? [...staticImports, ...dynamicImports] : staticImports
      await Promise.all(imports.map(warm))
    }
    catch (error) { debugVitestBrowser('collection:client-warmup', error instanceof Error ? error.message : error) }
  }
  await Promise.all(entries.map(warm))
  await client.waitForRequestsIdle()
  return graph
}

/**
 * Preload static app modules only; lazy story imports and optimizer-version URLs
 * stay excluded. Histoire's own versioned module URLs are stable for the server
 * lifetime, so they are kept.
 */
export function getStaticClientPreloads(graph: ReadonlyMap<string, readonly string[]>, entries: string[]): string[] {
  const urls = new Set<string>()
  /** Cycles and shared imports yield one hint without admitting lazy story modules. */
  function visit(url: string) {
    if (urls.has(url) || !graph.has(url) || (/[?&]v=/.test(url) && !isHistoireModuleVersionUrl(url))) return
    urls.add(url)
    for (const dependency of graph.get(url)!) visit(dependency)
  }
  entries.forEach(visit)
  return [...urls]
}

/** Finish initial optimization before any tester can race dependency export interop. */
export async function finishClientOptimization(client: ClientEnvironment): Promise<void> {
  const optimizer = client.depsOptimizer
  if (!optimizer) return
  await optimizer.init()
  await optimizer.scanProcessing
  const pending = Object.values(optimizer.metadata.discovered).map(dependency => dependency.processing).filter(Boolean)
  // Vite starts pending batches when scanning/crawling ends. Scheduling an
  // extra run can enqueue a second rebuild behind that batch; its promises
  // are already settled when the rebuild races tester startup.
  await Promise.all(pending)
}
