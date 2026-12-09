import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { checkReleaseBadges } from '../check-docs-release-badges.mjs'
import { createDocsPage, docsExpect } from './docs-page.fixture.mjs'

const realDocs = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs')

/** Copies the real docs into a temp dir, lets `mutate` break it, and runs the check on the result. */
async function runOnModifiedDocs(mutate) {
  const dir = await mkdtemp(join(tmpdir(), 'histoire-docs-'))
  try {
    await cp(realDocs, dir, { recursive: true, filter: source => !source.includes('node_modules') && !source.includes('/public') })
    await mutate(dir)
    await checkReleaseBadges(createDocsPage(dir), 'http://docs.test', docsExpect)
  }
  finally {
    await rm(dir, { recursive: true, force: true })
  }
}

describe('checkReleaseBadges', () => {
  it('passes on the shipped docs', async () => {
    await expect(checkReleaseBadges(createDocsPage(realDocs), 'http://docs.test', docsExpect)).resolves.toBeUndefined()
  })

  it('fails when a feature page loses its release badge', async () => {
    await expect(runOnModifiedDocs(dir => writeFile(join(dir, 'guide/mcp.md'), '# MCP server\n'))).rejects.toThrow('found no element')
  })

  it('fails when a documented route no longer exists', async () => {
    await expect(runOnModifiedDocs(dir => rm(join(dir, 'reference/sdk.md')))).rejects.toThrow('reference/sdk.md')
  })

  it('fails when an established config section gains an unreleased label', async () => {
    await expect(runOnModifiedDocs(dir => writeFile(join(dir, 'reference/config.md'), '### `plugins` <Badge type="tip" text="1.0-beta.2+" />\n')))
      .rejects
      .toThrow('expected 0 elements, found 1')
  })
})
