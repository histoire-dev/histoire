import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { expect, it } from 'vitest'
import { launchEmbedBrowser, STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'
import { createEmbedVueProject } from '../../utils/embed/vue-project.js'

it.each(['.', 'fixture-themes'])('loads only the requested dynamic stylesheet from %s in a built story', async (source) => {
  const fixture = await createEmbedVueProject('Lazy styles')
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  let browser: Awaited<ReturnType<typeof launchEmbedBrowser>> | undefined
  try {
    const styles = source === '.' ? fixture.root : join(fixture.root, 'node_modules', source)
    if (source !== '.') {
      await mkdir(styles)
      await writeFile(join(styles, 'package.json'), JSON.stringify({ name: source, version: '1.0.0' }))
    }
    // Font registration reveals which CSS modules executed without checking visual styling.
    for (const name of ['Shared', 'First', 'Second']) {
      await writeFile(join(styles, `${name}.css`), `@font-face { font-family: Fixture${name}; src: local(Arial) }`)
    }
    await writeFile(join(fixture.root, 'Book.story.vue'), `
      <script setup>
        import '${source}/Shared.css'
        function load(first) {
          return first ? import('${source}/First.css') : import('${source}/Second.css')
        }
      </script>
      <template>
        <Story id="styles">
          <button @click="load(true)">First</button>
          <button @click="load(false)">Second</button>
        </Story>
      </template>
    `)
    project = await createHistoireProject({ root: fixture.root, configFile: 'custom.ts' })
    await project.build()
    const server = await project.preview({ host: '127.0.0.1', port: 0 })
    await server.ready
    browser = await launchEmbedBrowser()
    const page = await browser.newPage()
    await page.goto(new URL('story/styles?variantId=_default', server.url).href)
    const frame = page.frameLocator(STANDALONE_SELECTED_FRAME).locator('[data-test-id="sandbox-render"]')
    const first = frame.getByRole('button', { name: 'First' })
    /** Read registrations from the selected story's document only. */
    const registrations = () => first.evaluate(() => Array.from(document.fonts, font => font.family).filter(name => name.startsWith('Fixture')).sort())
    expect(await registrations()).toEqual(['FixtureShared'])
    await first.click()
    await expect.poll(registrations).toEqual(['FixtureFirst', 'FixtureShared'])
    await frame.getByRole('button', { name: 'Second' }).click()
    await expect.poll(registrations).toEqual(['FixtureFirst', 'FixtureSecond', 'FixtureShared'])
  }
  finally {
    await browser?.close()
    await project?.close()
    await fixture.close()
  }
})
