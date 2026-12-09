import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { assertPortableDist } from './fixtures/portable-dist.js'

/** Portable built package directory; test/development imports are excluded. */
const packageRoot = fileURLToPath(new URL('../../', import.meta.url))

describe('published portable graph', () => {
  it('imports built entry without DOM globals', () => {
    const output = execFileSync(process.execPath, ['--input-type=module', '-e', `
      delete globalThis.window; delete globalThis.document;
      const api = await import(${JSON.stringify(new URL('../../dist/index.js', import.meta.url).href)});
      if (api.STATE_SYNC !== '__histoire:state-sync') throw new Error('Missing preview compatibility');
      console.log('portable');
    `], { encoding: 'utf8' })
    expect(output.trim()).toBe('portable')
  })

  it('ships JavaScript/declarations with only relative portable imports', async () => {
    const { declarations, sources } = await assertPortableDist(`${packageRoot}/dist`)
    expect(declarations).toBeGreaterThan(0)
    for (const source of sources) expect(source).not.toMatch(/\b(?:HTMLElement|HistoireTestHandler|HistoireTestContext)\b/)
  })
})
