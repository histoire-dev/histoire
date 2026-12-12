import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHistoireProject } from 'histoire/node'
import { describe, expect, it } from 'vitest'
import { launchEmbedBrowser, STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'
import { createEmbedHosts } from '../../utils/embed/hosts.js'
import { mountPreview } from '../../utils/embed/mount-preview.js'
import { createMcpFrameworkProject } from '../../utils/mcp/framework-project.js'

describe('isolated Svelte preview engine', () => {
  it('updates store globals without remount and retains state', async () => {
    const fixture = await createMcpFrameworkProject('svelte4')
    const hosts = await createEmbedHosts()
    const browser = await launchEmbedBrowser()
    const page = await browser.newPage()
    let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
    try {
      await writeFile(join(fixture.root, 'histoire.config.ts'), `import {HstSvelte} from '@histoire/plugin-svelte';export default {plugins:[HstSvelte()],storyMatch:['Isolated.story.svelte'],collectMaxThreads:1,mcp:false,preview:{globals:{token:'default'}},embed:{enabled:true,allowedOrigins:[${JSON.stringify(hosts.hostOrigin)}]}}`)
      await writeFile(join(fixture.root, 'Isolated.story.svelte'), `<script>import {useHistoireGlobalsStore} from 'histoire/client';export let Hst;const globals=useHistoireGlobalsStore();let count=4</script><Hst.Story id="svelte-isolated" layout={{type:'grid'}}><Hst.Variant id="one"><button on:click={()=>count++}>one:{count}:{$globals.token}</button></Hst.Variant><Hst.Variant id="two"><button on:click={()=>count++}>two:{count}:{$globals.token}</button></Hst.Variant></Hst.Story>`)
      project = await createHistoireProject({ root: fixture.root })
      await project.build()
      const server = await project.preview({ host: '127.0.0.1', port: 0 })
      await server.ready
      await page.goto(`${hosts.hostOrigin}/host.html`)
      await mountPreview(page, { url: server.url, storyId: 'svelte-isolated', variantId: 'one' })
      const sandbox = page.frames().find(frame => frame.url().includes('__sandbox.html'))!
      await expect.poll(() => sandbox.getByRole('button', { name: /^one:/ }).textContent()).toBe('one:4:default')
      const documentId = await page.evaluate('session.getSnapshot().runtime.runtimeId')
      await page.evaluate('session.settings.update({globals:{token:"changed"}})')
      await expect.poll(() => sandbox.getByRole('button', { name: /^one:/ }).textContent()).toBe('one:4:changed')
      await page.evaluate('session.state.patch({count:8})')
      await expect.poll(() => sandbox.getByRole('button', { name: /^one:/ }).textContent()).toBe('one:8:changed')
      expect(await page.evaluate('session.getSnapshot().runtime.runtimeId')).toBe(documentId)
      await page.evaluate('session.dispose()')
    }
    finally {
      await page.close()
      await project?.close()
      await browser.close()
      await hosts.close()
      await fixture.close()
    }
  })
})

it.each(['svelte4', 'svelte5'] as const)('keeps %s controls in sync without cloning circular imports', async (framework) => {
  const fixture = await createMcpFrameworkProject(framework)
  const browser = await launchEmbedBrowser()
  let project: Awaited<ReturnType<typeof createHistoireProject>> | undefined
  try {
    await writeFile(join(fixture.root, 'library.js'), 'export const library = { label: \'Save\' }; library.self = library')
    await writeFile(join(fixture.root, 'Conformance.story.svelte'), `<script lang="ts">
      import type { Hst as HistoireComponents } from '@histoire/plugin-svelte'
      import { library } from './library.js'
      export let Hst: HistoireComponents
      let disabled = false
    </script>
    <Hst.Story id="save">
      <Hst.Variant id="ready" title="Ready">
        <button {disabled}>{library.label}</button>
        <input type="checkbox" bind:checked={disabled} />
        <svelte:fragment slot="controls">
          <Hst.Checkbox title="Disabled" bind:value={disabled} />
        </svelte:fragment>
      </Hst.Variant>
    </Hst.Story>`)
    project = await createHistoireProject({ root: fixture.root })
    const options = { host: '127.0.0.1', port: 0 }
    if (framework === 'svelte5') await project.build()
    const server = framework === 'svelte5' ? await project.preview(options) : await project.startDev({ ...options, mcp: false, open: false })
    await server.ready
    const page = await browser.newPage({ viewport: { width: 1500, height: 940 } })
    await page.goto(new URL('story/save?variantId=ready', server.url).href)
    const canvas = page.frameLocator(STANDALONE_SELECTED_FRAME)
    const button = canvas.getByRole('button', { name: 'Save' })
    const control = page.frameLocator('iframe[title="Histoire custom controls"]').getByRole('checkbox', { name: 'Disabled' })
    expect(await button.isEnabled({ timeout: 10000 })).toBe(true)
    await control.click({ timeout: 10000 })
    await expect.poll(() => button.isDisabled()).toBe(true)
    expect(await control.isChecked()).toBe(true)
    await canvas.getByRole('checkbox').uncheck()
    await expect.poll(() => control.isChecked()).toBe(false)
    expect(await button.isEnabled()).toBe(true)
  }
  finally {
    await project?.close()
    await browser.close()
    await fixture.close()
  }
})
