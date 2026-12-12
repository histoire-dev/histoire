import { expect, it } from 'vitest'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { mountPreview } from '../../utils/embed/mount-preview.js'

it.each([
  { name: 'generated', id: 'dynamic-0', attributes: '' },
  { name: 'explicit', id: 'audience', attributes: 'id="audience"' },
])('keeps the selected $name variant isolated when an earlier sibling appears', async ({ id, attributes }) => {
  const fixture = await createEmbedBridgeFixture({
    mode: 'source-dev',
    story: `<script setup>
import { ref } from 'vue'
const segment = ref(false)
const audience = ref(true)
</script>
<template>
  <Story id="dynamic">
    <Variant v-if="segment" title="Segment"><p>Segment</p></Variant>
    <Variant v-if="audience" ${attributes} title="Audience"><p>Audience {{ segment }}</p></Variant>
    <Variant title="Metric"><p>Metric</p></Variant>
  </Story>
</template>`,
  })
  try {
    const page = await fixture.browser.newPage()
    await page.goto(`${fixture.hostOrigin}/host.html`)
    await mountPreview(page, { url: fixture.bookUrl, storyId: 'dynamic', variantId: id })
    const sandbox = page.frames().find(frame => frame.url().includes('__sandbox.html'))!
    const output = sandbox.getByRole('paragraph')
    expect(await output.allTextContents()).toEqual(['Audience false'])
    await page.evaluate('session.state.patch({ segment: true })')
    await sandbox.getByText('Audience true', { exact: true }).waitFor()
    expect(await output.allTextContents()).toEqual(['Audience true'])
    await page.evaluate('session.state.patch({ audience: false })')
    await expect.poll(() => output.allTextContents()).toEqual([])
    await page.evaluate('session.state.patch({ audience: true })')
    await expect.poll(() => output.allTextContents()).toEqual(['Audience true'])
  }
  finally {
    await fixture.close()
  }
})
