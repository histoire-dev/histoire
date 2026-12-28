import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { commentFixture } from '../../utils/comments.js'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { STANDALONE_SELECTED_FRAME } from '../../utils/embed/browser.js'

it('receives new replies without refreshing across UI channel hot replacement', async () => {
  const story = '<template><Story id="normal"><Variant id="one"><button>Original</button></Variant></Story></template>'
  const thread = commentFixture({ context: { storyId: 'normal', variantId: 'one' }, anchor: { x: 120, y: 120 }, agentId: 'offline' })
  const fixture = await createEmbedBridgeFixture({
    mode: 'source-dev',
    embedding: false,
    story,
    config: 'routerMode:"history",',
    files: { '.histoire/threads.json': JSON.stringify({ version: 1, threads: [thread] }) },
  })
  const page = await fixture.browser.newPage()
  page.setDefaultTimeout(15000)
  try {
    await page.addInitScript(() => performance.setResourceTimingBufferSize(5000))
    await page.goto(`${fixture.bookUrl}story/normal?variantId=one`)
    const frame = page.frameLocator(STANDALONE_SELECTED_FRAME)
    await frame.getByText('Original').waitFor({ timeout: 30000 })
    await page.getByRole('button', { name: 'Comment', exact: true }).click()
    await page.getByRole('button', { name: 'Open comment 1' }).click()
    const card = page.getByRole('region', { name: 'Comment conversation' })
    const reply = card.getByLabel('Reply to comment')
    // An unavailable preset produces a real terminal reply without starting an external agent.
    const failures = card.getByText('Agent request failed. Retry after checking the agent.')
    await reply.fill('First')
    await reply.press('Control+Enter')
    await failures.first().waitFor()
    await writeFile(join(fixture.root, 'Book.story.vue'), story.replace('Original', 'Changed'))
    await frame.getByText('Changed').waitFor()
    // Request a fresh Vite context for the same module without editing shared sources.
    await page.evaluate(`(async () => {
      const url = performance.getEntriesByType('resource').find(entry => entry.name.includes('/app/util/ui-channel.')).name
      const next = new URL(url)
      next.searchParams.set('t', Date.now().toString())
      await import(next.href)
    })()`)
    await reply.fill('Second')
    await reply.press('Control+Enter')
    await card.getByText('Second', { exact: true }).waitFor()
    await expect.poll(() => failures.count()).toBe(2)
  }
  finally {
    await page.close()
    await fixture.close()
  }
})
