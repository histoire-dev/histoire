import type { Plugin } from 'vite'
import { existsSync } from 'node:fs'

/**
 * Nuxt caches package-export conditions by environment name inside its resolver.
 * Histoire's collecting and browser servers both have a Vite client environment,
 * but collecting Vue files can require Node conditions. Separate only Nuxt's
 * cache key; nested Vite resolutions retain their real owning environment.
 */
export function isolateNuxtResolver(plugin: Plugin): Plugin {
  const hook = plugin.resolveId
  if (plugin.name !== 'nuxt:resolve-bare-imports' || !hook) return plugin
  const original = typeof hook === 'function' ? hook : hook.handler
  /** Preserve plugin context and hook metadata without mutating shared Nuxt plugin instance. */
  function resolveId(this: any, ...args: any[]) {
    if (!this.meta.histoire?.isCollecting || !this.environment) return original.apply(this, args as any)
    const environment = new Proxy(this.environment, { get(target, key) {
      return key === 'name' ? `histoire-collect:${target.name}` : Reflect.get(target, key, target)
    } })
    const context = new Proxy(this, { get(target, key) {
      if (key === 'environment') return environment
      const value = Reflect.get(target, key, target)
      return typeof value === 'function' ? value.bind(target) : value
    } })
    return original.apply(context, args as any)
  }
  return { ...plugin, resolveId: typeof hook === 'function' ? resolveId : { ...hook, handler: resolveId } }
}

/** Konva 9's Node entry requires native canvas, even in a Nuxt client plugin. */
export function konvaClientPlugin(): Plugin {
  return {
    name: 'histoire-nuxt:konva-client',
    enforce: 'pre',
    async resolveId(id, importer, options) {
      if (id !== 'konva' || !(this.meta as any).histoire?.isCollecting) return
      const resolved = await this.resolve(id, importer, { ...options, skipSelf: true })
      if (!resolved?.id.endsWith('/konva/lib/index-node.js')) return resolved
      const browser = resolved.id.replace(/index-node\.js$/, 'index.js')
      return existsSync(browser) ? { ...resolved, id: browser } : resolved
    },
  }
}
