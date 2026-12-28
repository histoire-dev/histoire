import { expect, it } from 'vitest'
import { commentFixture } from '../../utils/comments.js'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { linkEmbedFixturePlaywright } from '../../utils/embed/project.js'

it('attaches the pinned variant in the current theme while another variant is selected', async () => {
  const thread = commentFixture({ context: { storyId: 'normal', variantId: 'two' }, anchor: { x: 30, y: 30 } })
  const fixture = await createEmbedBridgeFixture({
    mode: 'source-dev',
    embedding: false,
    story: '<template><Story id="normal"><Variant id="one" title="First">First</Variant><Variant id="two" title="Second">Second</Variant></Story></template><style>body { background: white } @media (prefers-color-scheme: dark) { .dark body { background: rgb(29, 34, 39) } }</style>',
    config: 'routerMode:"history",theme:{defaultColorScheme:"light"},',
    files: { '.histoire/threads.json': JSON.stringify({ version: 1, threads: [thread] }) },
  })
  const page = await fixture.browser.newPage({ viewport: { width: 1800, height: 1000 } })
  page.setDefaultTimeout(15000)
  try {
    await linkEmbedFixturePlaywright(fixture.root)
    await page.goto(`${fixture.bookUrl}story/normal?variantId=one&arrange=grid`)
    await expect.poll(() => page.locator('.histoire-canvas-frame iframe').count(), { timeout: 30000 }).toBe(2)
    await page.getByRole('button', { name: 'Toggle dark mode', exact: true }).click()
    await page.getByRole('button', { name: 'Comment', exact: true }).click()
    await page.getByRole('button', { name: 'Open comment 1' }).click()
    const card = page.getByRole('region', { name: 'Comment conversation' })
    await card.getByRole('button', { name: 'Add to message' }).click()
    const capture = page.getByRole('menuitem', { name: /Capture screenshot/ })
    await page.getByRole('menu', { name: 'Add to message' }).waitFor()
    expect(await capture.count()).toBe(1)
    await capture.click()
    const remove = card.getByRole('button', { name: /^Remove .*\.png$/ })
    await remove.waitFor({ timeout: 30_000 })
    expect(await remove.getAttribute('aria-label')).toContain('normal--two')
    // Verify the stored PNG itself, including the capture browser's media preference.
    const pixel = await card.getByRole('button', { name: /^Open .*\.png$/ }).locator('img').evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')!
      context.drawImage(img, 0, 0)
      return Array.from(context.getImageData(100, 100, 1, 1).data)
    })
    expect(pixel).toEqual([29, 34, 39, 255])
    await remove.click()
    expect(await remove.count()).toBe(0)
  }
  finally {
    await page.close()
    await fixture.close()
  }
})
