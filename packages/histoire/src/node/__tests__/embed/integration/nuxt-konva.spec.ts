import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { expect, it } from 'vitest'
import { createMcpFrameworkProject } from '../../utils/mcp/framework-project.js'

it('collects Nuxt stories when a client plugin imports the browser build of Konva', async () => {
  const fixture = await createMcpFrameworkProject('nuxt4')
  const root = fixture.root
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  try {
    const dir = join(root, 'node_modules/konva')
    await mkdir(join(dir, 'lib'), { recursive: true })
    await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'konva', main: './lib/index-node.js', browser: './lib/index.js' }))
    await writeFile(join(dir, 'lib/index-node.js'), 'module.exports = require("canvas")')
    await writeFile(join(dir, 'lib/index.js'), 'module.exports = { version: "9.3.18" }')
    await mkdir(join(root, 'app/plugins'), { recursive: true })
    await writeFile(join(root, 'app/plugins/drawing.client.ts'), `
      import Konva from 'konva'
      if (!Konva.version) throw new Error('Missing Konva')
      export default defineNuxtPlugin(() => {})
    `)
    project = await createHistoireProject({ root })
    const dev = await project.startDev({ host: '127.0.0.1', port: 0, mcp: false, open: false })
    await dev.ready
    expect(project.getSnapshot().dev.catalog.stories.map(story => story.title)).toContain('Simple')
  }
  finally {
    await project?.close()
    await fixture.close()
  }
})
