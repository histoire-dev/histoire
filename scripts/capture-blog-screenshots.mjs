import { mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

/**
 * Captures blog post screenshots from the static docs demo (`docs/public/demo`).
 * Usage: node scripts/capture-blog-screenshots.mjs <post-slug>
 */
const requireExample = createRequire(new URL('../examples/vue3/package.json', import.meta.url))
const requireHistoire = createRequire(new URL('../packages/histoire/package.json', import.meta.url))
const { chromium } = requireExample('playwright')
const sirv = requireHistoire('sirv')
const slug = process.argv[2] ?? 'since-beta-1'
const outDir = new URL(`../docs/public/blog/${slug}/`, import.meta.url)
await mkdir(outDir, { recursive: true })

const storyId = 'src-components-basebutton-story-vue'
const server = createServer(sirv(fileURLToPath(new URL('../docs/public/', import.meta.url)), { dev: true }))
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })).newPage()

/** Opens a story variant and waits for fonts and canvas to settle. */
async function open(hash) {
  // Blank first so hash changes always reload the workbench and close leftover overlays.
  await page.goto('about:blank')
  await page.goto(`${origin}/demo/#${hash}`)
  await page.waitForTimeout(3500)
}
/** Saves a viewport screenshot under the post folder. */
async function shot(name) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, outDir)), animations: 'disabled' })
}
/** Switches the canvas to auto fit content sizing from the viewport menu. */
async function autoFit() {
  await page.getByRole('button', { name: 'Viewport', exact: true }).click()
  await page.getByText('Auto fit content', { exact: true }).click()
  await page.keyboard.press('Escape')
}
/** Clicks a button by accessible name. */
const click = name => page.getByRole('button', { name, exact: true }).first().click({ timeout: 5000 })
/** Selects an inspector tab, which may be exposed as a tab or a button. */
const tab = name => page.getByRole('tab', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).or(page.getByRole('menuitem', { name, exact: true })).first().click({ timeout: 5000 })

try {
  await open(`/story/${storyId}?variantId=${storyId}-0`)
  await click('Single variant'); await autoFit(); await page.waitForTimeout(1500); await shot('canvas')
  // Zoom in so the measured box model is easy to read, then hover and lock the button.
  for (let i = 0; i < 4; i++) await click('Zoom in')
  await click('Measure'); await page.waitForTimeout(800)
  const button = page.frameLocator('iframe:not([src*="controls=true"])').first().getByRole('button').first()
  const box = await button.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(800)
  await shot('measure')
  // Matrix of color and size on the same button, with custom axes seeded as saved preferences.
  await page.addInitScript((id) => {
    localStorage.setItem(`_histoire-ui-matrix/${id}`, JSON.stringify({
      rows: 'size', cols: 'color', base: {},
      customAxes: { color: ['default', 'green', 'red'], size: ['small', 'default', 'big'] },
    }))
  }, storyId)
  await open(`/story/${storyId}?variantId=${storyId}-0&arrange=matrix&rows=size&cols=color`)
  await autoFit(); await page.waitForTimeout(2500); await shot('matrix')
  await click('Settings')
  await page.getByRole('button', { name: 'Plugins', exact: true }).or(page.getByText('Plugins', { exact: true })).first().click({ timeout: 5000 })
  await page.waitForTimeout(1500); await shot('plugins')
  await page.getByRole('button', { name: 'Browse marketplace' }).or(page.getByRole('link', { name: 'Browse marketplace' })).first().click({ timeout: 5000 }); await page.waitForTimeout(1500); await shot('marketplace')

  // Extra shots are best effort: a missing control must not abort the run.
  const optional = async (name, run) => {
    try { await run(); await page.waitForTimeout(1200); await shot(name) }
    catch (error) { process.stderr.write(`skipped ${name}: ${error.message.split('\n')[0]}\n`) }
  }
  await optional('home', async () => { await open('/') })
}
finally {
  await browser.close()
  server.close()
}
