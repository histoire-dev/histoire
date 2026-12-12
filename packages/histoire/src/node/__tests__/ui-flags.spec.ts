import { describe, expect, it } from 'vitest'
import { createFlagsPlugin } from '../vite/extra-plugins.js'
import { createTestContext } from './utils/test-context.js'

/** Run the same synchronous transform Vite applies to a project module. */
function flagTransform(mode: 'dev' | 'build') {
  const plugin = createFlagsPlugin(createTestContext({ mode }))
  return plugin.transform as (code: string, id: string) => { code: string } | undefined
}

describe('workbench development flags', () => {
  it.each(['workbench.ts', 'mount.ts?v=1', 'Inspector.vue', 'bundle.mjs'])('replaces source and bundle flags in %s', (id) => {
    const transform = flagTransform('dev')
    expect(transform('const dev = __HISTOIRE_DEV__', id)?.code).toBe('const dev = true')
  })

  it('removes dev branches in static source helpers and Vue templates', () => {
    const transform = flagTransform('build')
    expect(transform('if (__HISTOIRE_DEV__) loadAgents()', 'workbench.ts')?.code).toBe('if (false) loadAgents()')
    expect(transform('_ctx.__HISTOIRE_DEV__ ? tests : null', 'Inspector.vue')?.code).toBe('false ? tests : null')
  })
})
