import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { commentFixture } from '../../utils/comments.js'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'

it('keeps a dragged pin conversation usable after a story edit', async () => {
  const story = '<template><Story id="normal"><Variant id="one" :init-state="() => ({ count: 1 })" v-slot="{ state }"><button>Count {{ state.count }}</button></Variant></Story></template>'
  const thread = commentFixture({
    context: { storyId: 'normal', variantId: 'one' },
    anchor: { x: 120, y: 120, selector: 'button' },
    body: 'Change the button',
    thread: [{ author: 'agent', agentId: 'codex', at: new Date().toISOString(), body: `${'Updated the button and checked the result. '.repeat(30)}\n\nChecks passed.` }],
  })
  const fixture = await createEmbedBridgeFixture({
    mode: 'source-dev',
    embedding: false,
    story,
    config: 'routerMode:\'history\',',
    files: { '.histoire/threads.json': JSON.stringify({ version: 1, threads: [thread] }) },
  })
  const page = await fixture.browser.newPage({ viewport: { width: 1400, height: 550 } })
  page.setDefaultTimeout(15_000)
  try {
    await page.goto(`${fixture.bookUrl}story/normal?variantId=one`)
    const frame = page.frameLocator(STANDALONE_SELECTED_FRAME).locator('[data-histoire-runtime-content]')
    await frame.getByText('Count 1').waitFor({ timeout: 30_000 })
    await page.getByRole('button', { name: 'Comment', exact: true }).click()
    const pin = page.getByRole('button', { name: 'Open comment 1' })
    await pin.click()
    const card = page.getByRole('region', { name: 'Comment conversation' })
    const reply = card.getByLabel('Reply to comment')
    await reply.fill('Keep this reply')
    // Drag far enough to uncover the original card without moving its canvas pin.
    const originalPin = await pin.boundingBox()
    const original = await card.boundingBox()
    await card.locator('header').first().hover({ position: { x: 40, y: 12 } })
    await page.mouse.down()
    await page.mouse.move(1399, 1, { steps: 5 })
    await page.mouse.up()
    const moved = await card.boundingBox()
    expect(moved.x).toBeGreaterThan(original.x + original.width)
    expect(moved.x + moved.width).toBeLessThanOrEqual(1400)
    expect(moved.y).toBeGreaterThanOrEqual(0)
    expect(await pin.boundingBox()).toEqual(originalPin)
    // Changing only the initializer must apply the new default in a fresh document.
    const originalDocument = await frame.getByText('Count 1').evaluate(() => performance.timeOrigin)
    await writeFile(join(fixture.root, 'Book.story.vue'), story.replace('count: 1', 'count: 2'))
    await frame.getByText('Count 2').waitFor({ timeout: 30_000 })
    await expect.poll(() => frame.getByText('Count 2').evaluate(() => performance.timeOrigin), { timeout: 30_000 }).not.toBe(originalDocument)
    // A locator click would scroll hidden content into view and mask lost follow.
    /** Whether the final paragraph can be reached without scrolling the log. */
    const latestVisible = () => card.getByText('Checks passed.', { exact: true }).evaluate((element: Element) => {
      const rect = element.getBoundingClientRect()
      return element.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))
    })
    await expect.poll(latestVisible).toBe(true)
    await page.setViewportSize({ width: 1400, height: 420 })
    await reply.click()
    await expect.poll(latestVisible).toBe(true)
    expect((await card.boundingBox()).x).toBe(moved.x)
    expect(await reply.inputValue()).toBe('Keep this reply')
    await card.getByRole('button', { name: 'Minimize comment' }).click()
    await expect.poll(() => card.isVisible()).toBe(false)
    await pin.click()
    await card.waitFor()
    expect((await card.boundingBox()).x).toBeLessThan(moved.x)
  }
  finally {
    await page.close()
    await fixture.close()
  }
})
