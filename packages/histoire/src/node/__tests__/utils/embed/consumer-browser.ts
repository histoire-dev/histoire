import type { Page } from 'playwright'
import { expect } from 'vitest'
import { launchEmbedBrowser } from './browser.js'

// Controls replicas share sandbox URL, but never reserve primary runtime ownership.
/** Lists actual primary documents separately from controls replicas. */
function primaryFrames(page: Page) {
  return page.frames().filter(frame => frame.url().includes('__sandbox.html') && new URL(frame.url()).searchParams.get('purpose') !== 'controls')
}

/** Every story focuses its own input on mount. Wait for all mounts before editing the host. */
async function expectPackedStories(page: Page, count: number) {
  await expect.poll(async () => {
    const frames = primaryFrames(page)
    if (frames.length !== count) return []
    return Promise.all(frames.map(frame => frame.locator('[data-capture-label]').textContent().catch(() => null)))
  }, { timeout: 45_000 }).toEqual(Array.from({ length: count }, () => expect.stringContaining('|packed')))
}

/** Real copied examples exercise installed SDK/native runtime, never repository aliases. */
export async function probeConsumerExamples(origin: string, bookUrl: string, modes: readonly ('explorer' | 'parts' | 'hidden' | 'native')[]) {
  const browser = await launchEmbedBrowser()
  try {
    for (const mode of modes) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
      const errors: string[] = []
      const vite: string[] = []
      page.on('console', (message) => {
        if (message.text().includes('[vite]')) vite.push(message.text())
      })
      page.setDefaultTimeout(45_000)
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', (response) => {
        if (response.status() >= 400 && !response.url().endsWith('/favicon.ico') && !(response.status() === 404 && response.url().endsWith('/histoire-embed-origins.json'))) errors.push(`${response.status()} ${new URL(response.url()).pathname}`)
      })
      try {
        await page.goto(`${origin}/${mode === 'native' ? 'native' : 'vanilla'}/?source=${encodeURIComponent(bookUrl)}`)
        if (mode === 'native') {
          await page.getByRole('button', { name: 'Connect two sessions', exact: true }).click()
          const variants = page.getByRole('button', { name: /^Deterministic capture \/.+/ })
          await expect.poll(() => variants.count(), { timeout: 45_000 }).toBe(2)
          await variants.nth(0).click()
          await variants.nth(1).click()
          await expectPackedStories(page, 2)
          await page.getByRole('textbox', { name: 'Host field', exact: true }).fill('Host remains reactive')
          expect(await page.getByRole('textbox', { name: 'Host field', exact: true }).inputValue()).toBe('Host remains reactive')
          await page.getByRole('textbox', { name: 'Host Vue control', exact: true }).first().fill('Host peer Vue')
          await expect.poll(() => page.getByText('Host peer Vue', { exact: true }).count()).toBe(1)
          await page.screenshot({ path: '/tmp/histoire-sdk15-packed-native.png', fullPage: true })
        }
        else {
          await page.getByLabel('View', { exact: true }).selectOption(mode)
          await page.getByRole('button', { name: 'Connect', exact: true }).click()
          if (mode === 'explorer') {
            await expect.poll(() => page.frames().filter(frame => new URL(frame.url()).searchParams.get('surface') === 'explorer').length, { timeout: 45_000 }).toBe(1)
            const explorer = page.frames().find(frame => new URL(frame.url()).searchParams.get('surface') === 'explorer')!
            await explorer.getByRole('button', { name: /^Deterministic capture \/.+/ }).click()
          }
          else {
            const selectors = page.getByLabel('Story / variant', { exact: true })
            await expect.poll(() => selectors.count(), { timeout: 45_000 }).toBe(mode === 'parts' ? 2 : 1)
            expect(primaryFrames(page)).toHaveLength(0)
            for (let index = 0; index < await selectors.count(); index++) await selectors.nth(index).selectOption('0')
            if (mode === 'hidden') {
              expect(primaryFrames(page)).toHaveLength(0)
              await page.getByRole('button', { name: 'Create hidden preview', exact: true }).click()
              await expect.poll(async () => (await page.locator('output').allTextContents()).some(text => text.startsWith('Runtime ready;')), { timeout: 45_000 }).toBe(true)
            }
          }
          await expectPackedStories(page, mode === 'parts' ? 2 : 1)
        }
        expect(await page.getByRole('alert').count()).toBe(0)
        expect(errors, `installed ${mode} against ${new URL(bookUrl).pathname}`).toEqual([])
        // pagehide invokes each example's explicit session disposal.
        await page.goto('about:blank')
        expect(page.frames()).toHaveLength(1)
        expect(errors).toEqual([])
      }
      catch (error) {
        const alerts = await page.getByRole('alert').allTextContents()
        const documents = await Promise.all(primaryFrames(page).map(async frame => ({ url: frame.url(), label: await frame.locator('[data-capture-label]').textContent({ timeout: 1000 }).catch(() => null) })))
        await page.screenshot({ path: `/tmp/histoire-sdk15-packed-${mode}-failure.png`, fullPage: true })
        throw new Error(`Installed ${mode} failed; page errors: ${errors.join('; ') || 'none'}; alerts: ${alerts.join('; ') || 'none'}; documents: ${JSON.stringify(documents)}; vite: ${vite.slice(-15).join('; ') || 'none'}`, { cause: error })
      }
      finally { await page.close() }
    }
  }
  finally { await browser.close() }
}
