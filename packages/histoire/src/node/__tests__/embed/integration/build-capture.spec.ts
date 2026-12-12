import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { expect, it } from 'vitest'
import { linkEmbedFixturePlaywright } from '../../utils/embed/project.js'
import { createEmbedVueProject } from '../../utils/embed/vue-project.js'

it('serves each variant during build and publishes a valid catalog after plugin writes', async () => {
  const fixture = await createEmbedVueProject('Capture')
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  try {
    await linkEmbedFixturePlaywright(fixture.root)
    await writeFile(join(fixture.root, 'Book.story.vue'), `
      <template>
        <Story>
          <Variant id="first"><button>One</button></Variant>
          <Variant id="second"><button>Two</button></Variant>
        </Story>
      </template>
    `)
    await writeFile(join(fixture.root, 'capture.ts'), `
      import config from './custom'
      import { chromium } from 'playwright'
      config.plugins.push({
        name: 'capture',
        onBuild(api) {
          const labels = []
          api.onPreviewStory(async ({ url }) => {
            const browser = await chromium.launch()
            try {
              const page = await browser.newPage()
              await page.goto(url)
              labels.push(await page.getByRole('button').innerText({ timeout: 5000 }))
            }
            finally { await browser.close() }
          })
          api.onBuildEnd(() => api.fs.writeFile(api.path.join(api.outputDir, 'labels.txt'), labels.join(',')))
        }
      })
      export default config
    `)
    project = await createHistoireProject({ root: fixture.root, configFile: 'capture.ts' })
    await project.build()
    const server = await project.preview({ host: '127.0.0.1', port: 0 })
    await server.ready
    expect(await (await fetch(new URL('labels.txt', server.url))).text()).toBe('One,Two')
  }
  finally {
    await project?.close()
    await fixture.close()
  }
})
