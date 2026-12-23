import type { InlineConfig, Plugin, PluginOption, ResolvedConfig, UserConfig as ViteConfig } from 'vite'
import type { Context } from '../context.js'
import { mergeConfig as mergeViteConfig } from 'vite'

/**
 * Plugins that turn the project into an application server or app build, by
 * name prefix. Vike's middleware answers Histoire's own pages, and its hooks
 * assert that a process never mixes build and serve, which static builds do
 * (story collection runs on a dev server). The ordinary plugins that Vike
 * extensions add to the same preset keep their own names, so they stay.
 */
const APPLICATION_PLUGIN_PREFIXES = ['vike:', '@brillout/vite-plugin-server-entry:vike:']

/**
 * Flattens a Vite plugin option the way Vite does: presets may nest arrays and
 * promises at any depth. Disabled (falsy) entries are dropped.
 * @param option Plugin option, usually the `plugins` array of a config.
 */
async function flattenVitePlugins(option: PluginOption): Promise<Plugin[]> {
  const resolved = await option
  if (Array.isArray(resolved)) {
    return (await Promise.all(resolved.map(flattenVitePlugins))).flat()
  }
  return resolved ? [resolved] : []
}

/**
 * Applies the user's `vite` histoire option on top of a Vite config and
 * normalizes the resulting plugin list.
 *
 * Plugins are flattened (a plugin option can be a nested and/or async array)
 * before `viteIgnorePlugins` and {@link APPLICATION_PLUGIN_PREFIXES} are
 * removed, so filtering by name works regardless of how the plugin was declared.
 * Accepts an already-resolved Vite config too (the one the context is built
 * from): only its plugin list is rewritten, everything else is passed through,
 * which is why the input type is handed back to the caller.
 * @param inputConfig The config to extend.
 * @param ctx The histoire context.
 */
export async function mergeHistoireViteConfig<T extends InlineConfig | ResolvedConfig>(
  inputConfig: T,
  ctx: Context,
): Promise<T> {
  let viteConfig = inputConfig as InlineConfig

  if (ctx.config.vite) {
    const command = ctx.mode === 'dev' ? 'serve' : 'build'
    const overrides = typeof ctx.config.vite === 'function'
      ? await ctx.config.vite(viteConfig as ViteConfig, {
        mode: ctx.mode,
        command,
      })
      : ctx.config.vite
    if (overrides) {
      viteConfig = mergeViteConfig(viteConfig, overrides)
    }
  }

  const ignored = ctx.config.viteIgnorePlugins ?? []
  viteConfig.plugins = (await flattenVitePlugins(viteConfig.plugins))
    .filter(plugin => !ignored.includes(plugin.name) && !APPLICATION_PLUGIN_PREFIXES.some(prefix => plugin.name?.startsWith(prefix)))

  return viteConfig as T
}
