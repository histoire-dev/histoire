import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { expect, it } from 'vitest'
import { createEmbedVueProject } from '../utils/embed/vue-project.js'

it('collects named ESM exports alongside CommonJS without substituting a sibling UMD bundle', async () => {
  const fixture = await createEmbedVueProject('Dependencies')
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  try {
    const dir = join(fixture.root, 'node_modules', 'fixture-library')
    await mkdir(dir)
    await writeFile(join(dir, 'package.json'), JSON.stringify({ type: 'module', main: './lib.esm.js' }))
    await writeFile(join(dir, 'lib.esm.js'), 'export const label = "ESM"')
    await writeFile(join(dir, 'lib.umd.js'), 'globalThis.fixtureLibrary = { label: "UMD" }')
    await writeFile(join(dir, 'other.cjs'), 'module.exports = "CommonJS"')
    await writeFile(join(fixture.root, 'Book.story.vue'), `
      <script setup>
        import { label } from 'fixture-library'
        import other from 'fixture-library/other.cjs'
      </script>
      <template><Story id="deps" :title="label + other">Story</Story></template>
    `)
    project = await createHistoireProject({ root: fixture.root, configFile: 'custom.ts' })
    const dev = await project.startDev({ host: '127.0.0.1', port: 0, open: false, mcp: false })
    await dev.ready
    expect(project.getSnapshot().dev.catalog.stories.find(story => story.id === 'deps')?.title).toBe('ESMCommonJS')
  }
  finally {
    await project?.close()
    await fixture.close()
  }
}, 60_000)
