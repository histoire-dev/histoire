import { SourceMap } from 'node:module'
import { rollup } from 'rollup'
import { expect, it } from 'vitest'
import { createFileNamePlugin, createFlagsPlugin } from '../vite/extra-plugins.js'
import { createMcpProjectFixture } from './utils/mcp/project.js'
import { createTestContext } from './utils/test-context.js'

it('preserves component source positions through filename and flag transforms', async () => {
  const fixture = await createMcpProjectFixture()
  try {
    // The post-transform receives JavaScript emitted by the Vue compiler.
    const file = await fixture.physical([
      'const _sfc_main = {}',
      'export default _sfc_main',
      'export const label = "after-export"',
      'export const flags = [__HISTOIRE_DEV__, "_ctx.__HISTOIRE_DEV__", "after-flags"]',
    ].join('\n'), 'Card.vue')
    const ctx = createTestContext({ mode: 'build', resolvedViteConfig: { root: fixture.root } })
    const bundle = await rollup({ input: file.path, plugins: [createFlagsPlugin(ctx), createFileNamePlugin(ctx)] })
    try {
      const { output: [chunk] } = await bundle.generate({ format: 'es', sourcemap: true })
      const component = await import(`data:text/javascript,${encodeURIComponent(chunk.code)}`)
      expect(component.default.__file).toBe('Card.vue')
      expect(component.flags).toEqual([false, 'false', 'after-flags'])
      const lines = chunk.code.split('\n')
      const map = new SourceMap(JSON.parse(chunk.map!.toString()))
      /** Resolve a surviving token in generated output to its source position. */
      function originalPosition(token: string) {
        const line = lines.findIndex(text => text.includes(token))
        return map.findEntry(line, lines[line].indexOf(token))
      }
      expect(originalPosition('"after-export"')).toMatchObject({ originalLine: 2, originalColumn: 21 })
      expect(originalPosition('"after-flags"')).toMatchObject({ originalLine: 3, originalColumn: 65 })
    }
    finally { await bundle.close() }
  }
  finally { await fixture.close() }
})
