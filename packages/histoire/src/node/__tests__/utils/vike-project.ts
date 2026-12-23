import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createMcpProjectFixture } from './mcp/project.js'

/** Page served by the fixture's application middleware, as Vike's SSR would. */
const VIKE_APP_PAGE = '<title>Fixture Vike app</title>'

/**
 * Vite config reproducing the parts of `vike/plugin` that conflict with Histoire: an async,
 * nested plugin preset whose hooks reject a process mixing build and serve, and whose
 * middleware answers every page request. The preset also carries an ordinary plugin, like
 * the ones Vike extensions add, and the project has a plugin of its own.
 */
const VITE_CONFIG = `
const guard = {
  name: 'vike:pluginSetGlobalContext:pre',
  config(_config, env) {
    // Vike keeps this on \`globalThis\`, across every config load of the process.
    const seen = globalThis.__fixtureVikeCommands ??= new Set()
    seen.add(env.command)
    if (seen.size > 1) throw new Error('[vike][Bug] build and serve mixed in one process')
  },
}
const ssr = {
  name: '@brillout/vite-plugin-server-entry:vike:dev',
  configureServer(server) {
    server.middlewares.use((_request, response) => response.end(${JSON.stringify(VIKE_APP_PAGE)}))
  },
}
/** Serves one virtual module. */
const virtualModule = (name, value) => ({
  name,
  resolveId: id => id === 'virtual:' + name ? '\\0' + name : undefined,
  load: id => id === '\\0' + name ? 'export default ' + JSON.stringify(value) : undefined,
})
export default {
  plugins: [
    [Promise.resolve([guard, ssr, [virtualModule('vike-extension', 'extension kept')]])],
    virtualModule('project-plugin', 'plugin kept'),
    { name: 'project-settings', config: () => ({ histoire: { storyMatch: ['**/*.book.js'] } }) },
  ],
}
`

/** Creates a disposable project whose Vite config uses the Vike-like preset. */
export async function createVikeProject() {
  const fixture = await createMcpProjectFixture()
  await writeFile(join(fixture.root, 'vite.config.mjs'), VITE_CONFIG)
  return {
    root: fixture.root,
    /** Removes the project and the process state its plugin left behind. */
    async close() {
      delete (globalThis as { __fixtureVikeCommands?: Set<string> }).__fixtureVikeCommands
      await fixture.close()
    },
  }
}
