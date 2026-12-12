import { join } from 'pathe'
import { createServer, loadConfigFromFile } from 'vite'
import { expect, it, vi } from 'vitest'
import { HstSvelte } from '../../../../histoire-plugin-svelte/src/index.node.js'
import { isolateSvelteKit } from '../../../../histoire-plugin-svelte/src/util/kit.js'
import { getDefaultConfig, mergeConfig } from '../config/index.js'
import { closeContext } from '../context.js'
import { getContextRegistry } from '../runtime/registry.js'
import { mergeHistoireViteConfig } from '../vite/merge-config.js'
import { createMcpFrameworkProject } from './utils/mcp/framework-project.js'
import { createMcpContext } from './utils/mcp/project.js'

it('retains Kit configuration and virtual modules while removing application middleware', () => {
  const kit = {
    name: 'vite-plugin-sveltekit-setup',
    config: vi.fn(),
    resolveId: vi.fn(),
    configureServer: vi.fn(),
    configurePreviewServer: vi.fn(),
  }
  const other = { name: 'user-plugin', configureServer: vi.fn() }
  const serverHook = other.configureServer
  expect(isolateSvelteKit().config.handler({}, { command: 'serve' })).toEqual({ appType: 'spa' })
  expect(isolateSvelteKit().config.handler({}, { command: 'build' })).toEqual({ appType: 'spa', define: { __SVELTEKIT_PAYLOAD__: '{}' } })
  isolateSvelteKit().configResolved({ plugins: [kit, other] })
  expect(kit.configureServer).toBeUndefined()
  expect(kit.configurePreviewServer).toBeUndefined()
  expect(kit.config).toBeTypeOf('function')
  expect(kit.resolveId).toBeTypeOf('function')
  expect(other.configureServer).toBe(serverHook)
})

it.each(['flat', 'nested'])('resolves a story override for $app/stores while keeping other Kit imports in a %s preset', async (preset) => {
  const project = await createMcpFrameworkProject('sveltekit')
  const ctx = createMcpContext(project.root)
  try {
    const override = join(project.root, 'src/histoire.setup.ts')
    const loaded = await loadConfigFromFile({ command: 'serve', mode: 'dev' }, undefined, project.root)
    const defaults = getDefaultConfig()
    const svelte = await HstSvelte().defaultConfig(defaults, ctx.mode, getContextRegistry(ctx).pluginContext)
    ctx.config = mergeConfig({ vite: { resolve: { alias: { '$app/stores': override } } } }, svelte || {}, defaults)
    // Plugin presets can wrap Kit's async plugin list inside another array.
    const plugins = preset === 'nested' ? [loaded.config.plugins] : loaded.config.plugins
    const vite = await mergeHistoireViteConfig({ ...loaded.config, plugins }, ctx)
    const server = await createServer({
      ...vite,
      configFile: false,
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
      root: project.root,
      logLevel: 'silent',
    })
    try {
      for (const { pluginContainer } of [server.environments.client, server.environments.ssr]) {
        expect((await pluginContainer.resolveId('$app/stores'))?.id).toBe(override)
        expect((await pluginContainer.resolveId('$app/env'))?.id).toContain('/app/env/')
      }
    }
    finally {
      await server.close()
    }
  }
  finally {
    await closeContext(ctx)
    await project.close()
  }
})
