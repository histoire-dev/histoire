import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { commentFixture } from '../../utils/comments.js'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'

it('keeps the pin conversation usable after a story edit', async () => {
  const story = '<template><Story id="normal"><Variant id="one"><button>Original</button></Variant></Story></template>'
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
    const frame = page.frameLocator(STANDALONE_SELECTED_FRAME)
    await frame.getByText('Original').waitFor({ timeout: 30_000 })
    await page.getByRole('button', { name: 'Comment', exact: true }).click()
    await page.getByRole('button', { name: 'Open comment 1' }).click()
    const card = page.getByRole('region', { name: 'Comment conversation' })
    const reply = card.getByLabel('Reply to comment')
    await reply.fill('Keep this reply')
    await writeFile(join(fixture.root, 'Book.story.vue'), story.replace('Original', 'Updated'))
    await frame.getByText('Updated').waitFor({ timeout: 30_000 })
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
    expect(await reply.inputValue()).toBe('Keep this reply')
    await card.getByRole('button', { name: 'Minimize comment' }).click()
    await expect.poll(() => card.isVisible()).toBe(false)
  }
  finally {
    await page.close()
    await fixture.close()
  }
})
