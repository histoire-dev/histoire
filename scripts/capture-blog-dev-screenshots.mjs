/* eslint-disable style/max-statements-per-line -- compact one-off capture script */
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

/**
 * Captures dev-server-only blog screenshots (AI, comments, embeds, accessibility).
 * Usage: node scripts/capture-blog-dev-screenshots.mjs <dev-server-origin> [post-slug]
 */
const requireExample = createRequire(new URL('../examples/vue3/package.json', import.meta.url))
const { chromium } = requireExample('playwright')
const origin = process.argv[2] ?? 'http://127.0.0.1:6216'
const slug = process.argv[3] ?? 'since-beta-1'
const outDir = new URL(`../docs/public/blog/${slug}/`, import.meta.url)
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })).newPage()

/** Opens a hash route on the dev server and lets the canvas settle. */
async function open(hash) {
  await page.goto('about:blank')
  await page.goto(`${origin}${hash}`)
  await page.waitForTimeout(5000)
}
/** Saves a viewport screenshot under the post folder. */
async function shot(name) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, outDir)), animations: 'disabled' })
}
/** Runs one best-effort capture so a missing control does not abort the rest. */
async function optional(name, run) {
  try { await run(); await page.waitForTimeout(1500); await shot(name) }
  catch (error) { process.stderr.write(`skipped ${name}: ${error.message.split('\n')[0]}\n`) }
}
/** Clicks a button by accessible name. */
const click = name => page.getByRole('button', { name, exact: true }).first().click({ timeout: 8000 })

const story = 'src-components-basebutton-story-vue'
try {
  await optional('ai-comment', async () => {
    await open(`/story/${story}?variantId=${story}-0`)
    await click('Single variant')
    await page.keyboard.press('c')
    await page.waitForTimeout(800)
    const frame = page.frameLocator('iframe:not([src*="controls=true"])').first()
    const box = await frame.getByRole('button').first().boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  })
  await optional('ai-settings', async () => {
    await open('/')
    await click('Settings')
    await page.getByRole('button', { name: /AI agents/ }).or(page.getByText(/AI agents/).first()).first().click({ timeout: 8000 })
  })
  await optional('embed-dialog', async () => {
    await open(`/story/${story}?variantId=${story}-0`)
    await click('Embed')
    await page.getByRole('menuitem', { name: 'Embed this variant' }).or(page.getByText('Embed this variant')).first().click({ timeout: 8000 })
  })
  await optional('a11y', async () => {
    const id = 'src-components-a11yissues-story-vue'
    await open(`/story/${id}?variantId=${id}-2`)
    await click('Single variant')
    const tab = page.getByRole('tab', { name: 'Accessibility', exact: true })
    if (!await tab.count()) await click('More tabs')
    await tab.or(page.getByRole('menuitem', { name: 'Accessibility', exact: true })).first().click({ timeout: 8000 })
  })
  await optional('tests', async () => {
    // A story with a mocked module, a failing test, a skipped test and a todo.
    const testsStory = 'src-components-blogtestsdemo-story-vue'
    await open(`/story/${testsStory}?variantId=${testsStory}-0`)
    await page.getByRole('tab', { name: /^Tests/ }).first().click({ timeout: 8000 })
    await page.getByRole('button', { name: /^Run/ }).first().click({ timeout: 8000 })
    await page.waitForTimeout(15000)
    // Also open the workbench Tests panel so both entry points show in one capture.
    await page.getByRole('button', { name: /^Tests/ }).first().click({ timeout: 8000 })
    await page.getByRole('button', { name: 'Failing', exact: true }).click({ timeout: 8000 })
  })
}
finally {
  await browser.close()
}
