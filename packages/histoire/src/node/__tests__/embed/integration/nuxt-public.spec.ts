import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { expect, it } from 'vitest'
import { createMcpFrameworkProject } from '../../utils/mcp/framework-project.js'

it('serves and builds Nuxt layer public files with project overrides', async () => {
  const fixture = await createMcpFrameworkProject('nuxt4')
  const root = fixture.root
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  try {
    await mkdir(join(root, 'layer/public'), { recursive: true })
    await mkdir(join(root, 'public'), { recursive: true })
    await writeFile(join(root, 'layer/nuxt.config.ts'), 'export default defineNuxtConfig({})')
    const config = join(root, 'nuxt.config.ts')
    await writeFile(config, (await readFile(config, 'utf8')).replace('defineNuxtConfig({', 'defineNuxtConfig({ extends: [\'./layer\'],'))
    await writeFile(join(root, 'layer/public/layer.txt'), 'layer')
    await writeFile(join(root, 'layer/public/shared.txt'), 'fallback')
    await writeFile(join(root, 'public/shared.txt'), 'project')
    project = await createHistoireProject({ root })
    const dev = await project.startDev({ host: '127.0.0.1', port: 0, mcp: false, open: false })
    await dev.ready
    expect(await (await fetch(new URL('layer.txt', dev.url))).text()).toBe('layer')
    expect(await (await fetch(new URL('shared.txt', dev.url))).text()).toBe('project')
    await dev.close()
    const { outDir } = await project.build()
    expect(await readFile(join(outDir, 'layer.txt'), 'utf8')).toBe('layer')
    expect(await readFile(join(outDir, 'shared.txt'), 'utf8')).toBe('project')
    await expect(readFile(join(root, 'public/layer.txt'))).rejects.toMatchObject({ code: 'ENOENT' })
  }
  finally {
    await project?.close()
    await fixture.close()
  }
})
