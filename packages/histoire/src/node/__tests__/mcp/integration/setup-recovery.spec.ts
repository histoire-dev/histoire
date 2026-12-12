import { mkdir, rename, unlink, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { expect, it } from 'vitest'
import { createProjectRuntimeController } from '../../../../../dist/node/runtime/controller.js'
import { createMcpCliProject } from '../../utils/mcp/cli-project.js'

it.each([
  ['./src/late-setup.ts', 'src/late-setup.ts'],
  ['/src/late-setup.ts', 'src/late-setup.ts'],
  ['./src/late-setup', 'src/late-setup.ts'],
  ['./src/setup', 'src/setup/index.ts'],
])('recovers Vue stories when %s arrives after configuration and changes in place', async (file, target) => {
  const fixture = await createMcpCliProject()
  const { root } = fixture
  const config = join(root, 'histoire.config.ts')
  const setup = join(root, target)
  const controller = createProjectRuntimeController({ root, port: 0, agents: false })
  const story = `<script setup>
import { inject } from 'vue'
const label = inject('label', 'No setup')
</script>
<template><Story><Variant :title="label" /></Story></template>`
  const base = `import { HstVue } from '@histoire/plugin-vue'
export default { plugins: [HstVue()], collectMaxThreads: 2, storyMatch: ['*.story.vue'],`
  /** Use setup-provided metadata so bypassing setup cannot pass. */
  const source = (label: string) => `export function setupVue3({ app }) { app.provide('label', '${label}') }`
  try {
    await mkdir(dirname(setup), { recursive: true })
    await writeFile(join(root, 'Book.story.vue'), story)
    await writeFile(config, `${base} }`)
    const initial = await controller.start()
    expect(initial.context.storyFiles[0].story.variants[0].title).toBe('No setup')
    const setupFile = target.endsWith('/index.ts') ? { server: file, browser: './browser-only.ts' } : file
    await writeFile(config, `${base} setupFile: ${JSON.stringify(setupFile)} }`)
    await expect.poll(() => controller.current?.epoch !== initial.epoch && controller.status === 'ready', { timeout: 20000 }).toBe(true)
    const runtime = controller.current!
    await writeFile(join(root, 'Second.story.vue'), story)
    /** Both the existing story and the newly discovered one must report the cause. */
    const expectFailures = async (message: RegExp) => {
      const expected = expect.stringMatching(message)
      await expect.poll(() => [...runtime.collectionOutcomes!.values()].map(o => String(o.error)), { timeout: 10000 }).toEqual([expected, expected])
    }
    /** Read actual collected metadata from the same generation after every edit. */
    const expectTitles = async (label: string) => {
      await expect.poll(() => [...runtime.collectionOutcomes!.values()].map(o => o.story?.variants[0]?.title), { timeout: 10000 }).toEqual([label, label])
    }
    const missing = new RegExp(`Cannot resolve Histoire setup file ".*${basename(file).replaceAll('.', '\\.')}"`)
    await expectFailures(missing)
    await writeFile(setup, source('Created'))
    await expectTitles('Created')
    await writeFile(setup, source('Changed'))
    await expectTitles('Changed')
    await writeFile(join(root, 'replacement.ts'), 'throw new Error("Setup exploded")')
    await rename(join(root, 'replacement.ts'), setup)
    await expectFailures(/Setup exploded/)
    await unlink(setup)
    await expectFailures(missing)
    await writeFile(setup, source('Restored'))
    await expectTitles('Restored')
  }
  finally {
    await controller.close()
    await fixture.close()
  }
})
