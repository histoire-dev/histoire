import { createServer } from 'vite'
import { expect, it, onTestFinished } from 'vitest'
import { closeContext, createContext } from '../context.js'
import { getViteConfigWithPlugins } from '../vite/index.js'
import { createVikeProject } from './utils/vike-project.js'

it.each(['dev', 'build'] as const)('serves Histoire and keeps ordinary Vite plugins beside Vike in %s mode', async (mode) => {
  const project = await createVikeProject()
  onTestFinished(project.close)
  const ctx = await createContext({ root: project.root, mode })
  onTestFinished(() => closeContext(ctx))
  // The project's own plugin contributes Histoire options during config resolution.
  expect(ctx.config.storyMatch).toContain('**/*.book.js')

  // A static build also runs a dev server to collect stories.
  const { viteConfig } = await getViteConfigWithPlugins(mode === 'build', ctx)
  const server = await createServer({
    ...viteConfig,
    logLevel: 'silent',
    server: { ...viteConfig.server, port: 0, hmr: false, watch: null },
  })
  onTestFinished(() => server.close())
  await server.listen()

  /** Fetches the actual workbench or a virtual module from the project. */
  async function get(path: string) {
    const response = await fetch(new URL(path, server.resolvedUrls!.local[0]), { headers: { accept: 'text/html' } })
    expect(response.status).toBe(200)
    return response.text()
  }

  expect(await get('/')).toContain('/bundle-main.js')
  expect(await get('/@id/virtual:project-plugin')).toContain('plugin kept')
  expect(await get('/@id/virtual:vike-extension')).toContain('extension kept')
})
