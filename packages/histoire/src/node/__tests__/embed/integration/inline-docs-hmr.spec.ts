import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { createEmbedBridgeFixture } from '../../utils/embed/bridge-fixture.js'
import { trackPageReloads } from '../../utils/embed/browser.js'

/** One story whose only documentation is its own `<docs>` block. */
function story(docs: string, lang: string) {
  return `<template><Story id="inline" title="Inline"><Variant id="one">Inline content</Variant></Story></template>\n<docs${lang}>\n${docs}\n</docs>\n`
}

/** Dev book showing the Docs tab of that story, served under the fixture's `/book/` base. */
async function openInlineDocs(lang: string) {
  const fixture = await createEmbedBridgeFixture({
    mode: 'dev',
    embedding: false,
    // Own file name: the fixture's `Book.story.vue` has sibling Markdown, which wins over `<docs>`.
    files: { 'Inline.story.vue': story('# First docs', lang) },
  })
  onTestFinished(() => fixture.close())
  const page = await fixture.browser.newPage()
  const reloads = trackPageReloads(page)
  /** Browser errors, including failed requests. */
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(`${fixture.bookUrl}story/inline?variantId=one&tab=docs`)
  await page.getByRole('heading', { name: 'First docs', exact: true }).waitFor({ timeout: 60_000 })
  await reloads.settled()
  return {
    page,
    errors,
    /** Saves the story with new documentation and waits until the Docs tab shows it. */
    async save(heading: string, body = '') {
      await writeFile(join(fixture.root, 'Inline.story.vue'), story(`# ${heading}${body}`, lang))
      await page.getByRole('heading', { name: heading, exact: true }).waitFor({ timeout: 20_000 })
    },
  }
}

describe('inline docs block hot updates', () => {
  it.each([' lang="md"', ''])('shows each saved edit of a <docs%s> block in the Docs tab without errors', async (lang) => {
    // Collection and Vite failures only reach the terminal; observe without silencing it.
    const terminal = vi.spyOn(console, 'error')
    onTestFinished(() => terminal.mockRestore())
    const book = await openInlineDocs(lang)

    await book.save('Second docs', '\n\nIt\'s `code` & {{ braces }}\n\n```ts\nconst a: number = 1\n```')
    await book.save('Third docs')

    expect(book.errors).toEqual([])
    expect(terminal.mock.calls).toEqual([])
  }, 150_000)

  it('reopens documentation already read while the server refuses its asset', async () => {
    const book = await openInlineDocs(' lang="md"')
    // The server retires an asset as soon as it publishes; the book may still be on that publication.
    await book.page.route('**/assets/histoire-local-docs-*', route => route.fulfill({ status: 404, json: { code: 'STALE_REVISION' } }))

    await book.page.getByRole('tab', { name: /^Props/ }).click()
    await book.page.getByRole('tab', { name: 'Docs', exact: true }).click()

    await book.page.getByRole('heading', { name: 'First docs', exact: true }).waitFor({ timeout: 20_000 })
    expect(book.errors).toEqual([])
  }, 150_000)
})
