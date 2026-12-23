import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import sirv from 'sirv'
import { describe, expect, it } from 'vitest'
import { closeOwnedServer, listenOwnedServer } from '../../../runtime/hosting/listener.js'
import { launchEmbedBrowser, STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'
import { createMcpFrameworkProject } from '../../utils/mcp/framework-project.js'
import { closeMcpFixtures } from '../../utils/mcp/process.js'

/** Outline of the custom collection icon, expected verbatim in the rendered SVG. */
const STAR = 'M12 2l3 7h7l-6 5l2 8l-6-4l-6 4l2-8l-6-5h7z'

describe('nuxt icon in stories', () => {
  // A static book has no Nitro server to answer Nuxt Icon's `server` provider.
  it('renders custom icons of a private server-provider app in a static book without asking the Iconify API', async () => {
    // The Nuxt UI example is the fixture with Nuxt Icon installed (through `@nuxt/ui`).
    const fixture = await createMcpFrameworkProject('nuxt-ui')
    const cleanup: (() => Promise<unknown>)[] = [() => fixture.close()]
    try {
      const browser = await launchEmbedBrowser()
      cleanup.push(() => browser.close())
      const files = {
        'nuxt.config.ts': `export default defineNuxtConfig({ compatibilityDate: '2025-02-10', modules: ['@nuxt/ui'], ui: { fonts: false, colorMode: false }, icon: { provider: 'server', fallbackToApi: false, customCollections: [{ prefix: 'my', dir: './icons' }] } })`,
        'histoire.config.ts': `import { HstNuxt } from '@histoire/plugin-nuxt'; import { HstVue } from '@histoire/plugin-vue'; export default { plugins: [HstVue(), HstNuxt()], storyMatch: ['app/components/Icons.story.vue'], collectMaxThreads: 1, mcp: false }`,
        'icons/star.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="${STAR}"/></svg>`,
        'app/components/global/GlobalDot.vue': '<template><svg data-testid="dot" viewBox="0 0 10 10" width="1em" height="1em"><circle cx="5" cy="5" r="5" /></svg></template>',
        'app/components/Icons.story.vue': '<template><Story id="nuxt-icons"><Variant id="main"><Icon data-testid="svg" name="my:star" mode="svg" /><Icon name="GlobalDot" /><Icon name="carbon:add" mode="svg" /></Variant></Story></template>',
      }
      for (const [name, content] of Object.entries(files)) {
        const path = join(fixture.root, name)
        await mkdir(dirname(path), { recursive: true })
        await writeFile(path, content)
      }
      const project = await createHistoireProject({ root: fixture.root })
      cleanup.push(() => project.close())
      const built = await project.build()
      const server = createServer(sirv(built.outDir, { dev: true, single: true }))
      cleanup.push(() => closeOwnedServer(server))
      const url = await listenOwnedServer(server, 0, '127.0.0.1')

      const page = await browser.newPage()
      // `carbon:add` is not bundled: only the app's own endpoint may be asked for it.
      const external: string[] = []
      await page.route(address => address.origin !== url, (route) => {
        external.push(route.request().url())
        return route.abort()
      })
      await Promise.all([
        page.waitForRequest(request => request.url().startsWith(`${url}/api/_nuxt_icon/carbon.json`), { timeout: 30_000 }),
        page.goto(`${url}/story/nuxt-icons?variantId=main`),
      ])
      const story = page.frameLocator(STANDALONE_SELECTED_FRAME)
      await expect.poll(() => story.getByTestId('dot').count(), { timeout: 15_000 }).toBe(1)
      await expect.poll(() => story.locator('[data-testid="svg"] path').getAttribute('d'), { timeout: 15_000 }).toBe(STAR)
      expect(external).toEqual([])
    }
    finally {
      await closeMcpFixtures(cleanup)
    }
  })
})
