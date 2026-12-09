import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { assertPortableDist } from '../../../histoire-protocol/src/__tests__/fixtures/portable-dist.js'

/** Build directory proves package shape rather than source aliases. */
const dist = fileURLToPath(new URL('../../dist/', import.meta.url))

describe('sDK portable import', () => {
  it('loads built public and internal entries without DOM/framework globals', () => {
    const output = execFileSync(process.execPath, ['--input-type=module', '-e', `
      delete globalThis.window; delete globalThis.document;
      const sdk = await import(${JSON.stringify(new URL('../../dist/index.js', import.meta.url).href)});
      await import(${JSON.stringify(new URL('../../dist/internal.js', import.meta.url).href)});
      if (new sdk.HistoireSdkError('DISPOSED', 'closed').code !== 'DISPOSED') throw new Error('Error mismatch');
      console.log('portable');
    `], { encoding: 'utf8' })
    expect(output.trim()).toBe('portable')
  })

  it('limits emitted runtime/declaration imports to local code and protocol', async () => {
    const { declarations } = await assertPortableDist(dist, ['@histoire/protocol'])
    expect(declarations).toBeGreaterThan(0)
  })
})
