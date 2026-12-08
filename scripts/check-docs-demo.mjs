import assert from 'node:assert/strict'
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { checkReleaseBadges } from './check-docs-release-badges.mjs'
import { checkSourcePane, expandSource } from './check-docs-source.mjs'

const requireExample = createRequire(new URL('../examples/vue3/package.json', import.meta.url))
const requireHistoire = createRequire(new URL('../packages/histoire/package.json', import.meta.url))
const { chromium } = requireExample('playwright')
const expect = requireExample('playwright/test').expect.configure({ timeout: 15000 })
const sirv = requireHistoire('sirv')
const output = fileURLToPath(new URL('../docs/.vitepress/dist/', import.meta.url))
const screenshots = process.argv.includes('--screenshots')

/** Captures shipped UI after real canvas and authored controls finish mounting. */
async function captureWorkbench(page, origin) {
  const storyId = 'src-components-basebutton-story-vue'
  const directory = new URL('../docs/public/screenshots/', import.meta.url)
  await mkdir(directory, { recursive: true })
  for (const theme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: theme })
    // Fresh navigation also initializes isolated authored controls in this theme.
    await page.goto(`${origin}/demo/#/story/${storyId}?variantId=${storyId}-0`)
    const stories = page.locator('[aria-label="Workbench"] [aria-label="Stories"]')
    if (await stories.getAttribute('aria-expanded') !== 'true') await stories.click()
    await page.getByRole('button', { name: 'Viewport', exact: true }).click()
    await page.getByRole('textbox', { name: 'Custom width', exact: true }).fill('240')
    await page.getByRole('textbox', { name: 'Custom height', exact: true }).fill('180')
    await page.getByRole('textbox', { name: 'Custom height', exact: true }).press('Enter')
    await page.getByRole('button', { name: 'Viewport', exact: true }).click()
    await expandSource(page)
    await expect(page.locator('.histoire-source-content')).toContainText('BaseButton')
    const controls = page.frameLocator('iframe[src*="controls=true"]')
    await expect(controls.getByText('Disabled', { exact: true })).toBeVisible()
    for (const [index, text] of ['Click me', 'Click me', 'Click me!'].entries()) {
      const frame = page.frameLocator('iframe:not([src*="controls=true"])').nth(index)
      await expect(frame.locator('[data-test-id="sandbox-render"]').getByRole('button', { name: text, exact: true })).toBeVisible()
    }
    await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /htw-dark/ : /^(?!.*htw-dark)/)
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    await page.screenshot({ path: fileURLToPath(new URL(`workbench-${theme}.png`, directory)), animations: 'disabled' })
  }
  await copyFile(new URL('workbench-light.png', directory), new URL('../screenshot.png', import.meta.url))
  process.stdout.write('Updated README and light/dark workbench screenshots.\n')
}

/**
 * Reads the effective page and nav bar background luminance (0-1) in the current color scheme.
 * Transparent nav layers are skipped by walking up to the first mostly opaque ancestor.
 */
function readSurfaceLuminance(page) {
  return page.evaluate(() => {
    const luminance = (color) => {
      const [r, g, b, a = 1] = color.match(/[\d.]+/g).map(Number)
      return { alpha: a, value: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 }
    }
    const effective = (element) => {
      for (let node = element; node; node = node.parentElement) {
        const result = luminance(getComputedStyle(node).backgroundColor)
        if (result.alpha > 0.5) return result.value
      }
      return luminance(getComputedStyle(document.body).backgroundColor).value
    }
    const nav = document.querySelector('.VPNavBar') ?? document.querySelector('.VPNav')
    return { page: effective(document.body), nav: effective(nav) }
  })
}

/** Checks the homepage hero demo, the live story SDK mount, and page/nav background consistency in both schemes. */
async function checkHomepage(page, origin) {
  const hero = page.locator('iframe[title="Histoire demo workbench"]')
  await hero.scrollIntoViewIfNeeded()
  await expect(page.frameLocator('iframe[title="Histoire demo workbench"]').locator('[aria-label="Workbench"]')).toBeVisible({ timeout: 30000 })

  const story = page.locator('.story')
  await story.scrollIntoViewIfNeeded()
  // Preview + controls iframes mount only when the SDK loads; `.state` shows on failure or while loading.
  await expect(page.locator('.story .live iframe')).toHaveCount(2, { timeout: 30000 })
  await expect(page.locator('.story .state')).toHaveCount(0)

  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto(origin)
    const { page: pageLuminance, nav } = await readSurfaceLuminance(page)
    for (const [name, value] of Object.entries({ page: pageLuminance, nav })) {
      assert.ok(scheme === 'light' ? value > 0.7 : value < 0.3, `${name} background luminance ${value.toFixed(2)} is wrong for ${scheme} scheme`)
    }
  }
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto(origin)
}

// Plain static serving deliberately has no SPA fallback: /demo/ and hash links
// must work on hosts that know nothing about Histoire's story routes.
const server = createServer(sirv(output, { dev: true }))
let browser
try {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const origin = `http://127.0.0.1:${server.address().port}`
  const catalogPath = 'marketplace/v1/official.json'
  const catalog = await fetch(`${origin}/${catalogPath}`)
  assert.equal(catalog.status, 200)
  assert.match(catalog.headers.get('content-type') ?? '', /^application\/json/)
  assert.equal(await catalog.text(), await readFile(new URL(`../docs/public/${catalogPath}`, import.meta.url), 'utf8'))
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', (response) => {
    // The embed origins override file is optional deployment config.
    if (response.url().startsWith(origin) && response.status() >= 400 && !(response.status() === 404 && response.url().endsWith('/histoire-embed-origins.json'))) {
      errors.push(`${response.status()} ${response.url()}`)
    }
  })

  await checkReleaseBadges(page, origin, expect)
  await page.goto(origin)
  await checkHomepage(page, origin)
  await page.getByRole('link', { name: 'Open the demo', exact: true }).first().click()
  await expect(page).toHaveURL(/\/demo\//)
  await expect(page.locator('[aria-label="Workbench"]')).toBeVisible()

  const storyId = 'src-components-demo-story-vue'
  const variantId = `${storyId}-0`
  await page.goto(`${origin}/demo/#/story/${storyId}?variantId=${variantId}`)
  const canvas = page.frameLocator(`iframe[src*="variantId=${variantId}"]:not([src*="controls=true"])`).locator('[data-test-id="sandbox-render"]')
  await expect(canvas.getByText('Hello world!', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'message', exact: true }).fill('Edited in the demo')
  await expect(canvas.getByText('Edited in the demo', { exact: true })).toBeVisible()

  await expandSource(page)
  await expect(page.locator('.histoire-source-content')).toContainText('Edited in the demo')
  await page.getByRole('tab', { name: 'Docs', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Message', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Docs', exact: true })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Message', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Screenshot', exact: true })).toHaveCount(0)
  await expect(page.locator('[data-shell-pane="tests"]')).toHaveCount(0)

  // Verify the same public entry works on narrow screens before capturing desktop.
  await page.setViewportSize({ width: 390, height: 844 })
  const stories = page.locator('[aria-label="Workbench"] [aria-label="Stories"]')
  if (await stories.getAttribute('aria-expanded') === 'true') await stories.click()
  await page.getByRole('tab', { name: 'Props', exact: true }).click()
  await expect(canvas.getByText('Hello world!', { exact: true })).toBeVisible()
  await page.setViewportSize({ width: 1600, height: 1000 })

  if (screenshots) await captureWorkbench(page, origin)

  await checkSourcePane(browser, origin, expect)

  await page.goto(`${origin}/guide/ui-shell.html`)
  await expect(page.getByRole('heading', { name: /^Workbench layout/ })).toBeVisible()
  if (!screenshots) {
    const image = page.locator('.workbench-demo img:visible')
    await image.scrollIntoViewIfNeeded()
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBe(1600)
  }
  assert.deepEqual(errors, [], 'Docs and demo must load without browser errors or missing local assets')
  process.stdout.write('Docs/demo passed: release badges, navigation, prop editing, source persistence and highlighting, docs deep link, reload, mobile canvas, static capabilities.\n')
}
finally {
  await browser?.close()
  server.closeAllConnections()
  await new Promise(resolve => server.close(resolve))
}
