import type { ViteDevServer } from 'vite'
import type { Context } from '../context.js'
import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import { createTestCollectionEligibility } from '../test/eligibility/index.js'
import { collectionEligibilityTransformPlugin } from '../test/eligibility/transforms.js'
import { GENERATED_GLOBAL_SETUP, NOOP_ID, SETUP_ID } from '../virtual/index.js'

describe('createTestCollectionEligibility deduplication', () => {
  it('deduplicates resolveId, watcher.add and per-analysis leaf fingerprints while respecting HMR and fresh analyses', async () => {
    const storyCount = 20
    const stories = Array.from({ length: storyCount }, (_, i) => ({
      path: `/project/story-${i}.story.vue`,
      moduleId: `/project/story-${i}.story.vue`,
      story: { id: `story-${i}`, docsOnly: false },
    }))
    const ctx = { root: '/project', storyFiles: stories } as unknown as Context
    const transformPlugin = collectionEligibilityTransformPlugin(ctx) as { transform: (code: string, id: string) => void }

    const sources = new Map<string, string>([
      [NOOP_ID, 'export {}'],
      ['/project/barrel.js', `export * from './leaf.js'\nexport * from 'virtual:shared-leaf'`],
      ['/project/leaf.js', 'export const value = 1'],
      ['\0virtual:shared-leaf', 'export const virtualLeaf = 1'],
      ...stories.map(s => [s.path, `import { value } from './barrel.js'\nexport default value`] as const),
    ])

    const resolveId = vi.fn(async (id: string) => {
      if (id === SETUP_ID || id === GENERATED_GLOBAL_SETUP) return { id: NOOP_ID }
      if (id === './barrel.js') return { id: '/project/barrel.js' }
      if (id === './leaf.js') return { id: '/project/leaf.js' }
      if (id === 'virtual:shared-leaf') return { id: '\0virtual:shared-leaf' }
      if (sources.has(id)) return { id }
      return null
    })
    const load = vi.fn(async (id: string) => sources.get(id))
    const transform = vi.fn(async (code: string, id: string) => {
      transformPlugin.transform.call({}, code, id)
      return { code }
    })
    const watcher = Object.assign(new EventEmitter(), { add: vi.fn() })
    const server = {
      watcher,
      environments: {
        client: {
          pluginContainer: { resolveId, load, transform },
          moduleGraph: { ensureEntryFromUrl: vi.fn(async () => {}) },
        },
      },
    } as unknown as ViteDevServer

    const service = createTestCollectionEligibility(ctx, server)

    // 1. First analyze across 20 stories sharing barrel -> leaf + virtual leaf.
    const first = await service.analyze(undefined, undefined, true)
    expect(first.evidence.size).toBe(storyCount)

    const barrelToLeafResolves = resolveId.mock.calls.filter(([id, imp]) => id === './leaf.js' && imp === '/project/barrel.js')
    const barrelWatchAdds = watcher.add.mock.calls.filter(([file]) => file === '/project/barrel.js')
    const leafLoads = load.mock.calls.filter(([id]) => id === '\0virtual:shared-leaf')

    expect(barrelToLeafResolves).toHaveLength(1)
    expect(barrelWatchAdds).toHaveLength(1)
    expect(leafLoads).toHaveLength(1)

    // 2. Second analyze without HMR: resolveId is served from revision cache, but virtual leaf is re-fingerprinted once.
    resolveId.mockClear()
    load.mockClear()
    const second = await service.analyze(undefined, undefined, true)
    expect(second.evidence.size).toBe(storyCount)
    expect(resolveId).not.toHaveBeenCalled()
    expect(load.mock.calls.filter(([id]) => id === '\0virtual:shared-leaf')).toHaveLength(1)

    // 3. HMR change on a proved dependency retires the revision and clears resolvedIds.
    watcher.emit('all', 'change', '/project/barrel.js')
    resolveId.mockClear()
    const third = await service.analyze(undefined, undefined, true)
    expect(third.evidence.size).toBe(storyCount)
    expect(resolveId.mock.calls.filter(([id, imp]) => id === './leaf.js' && imp === '/project/barrel.js')).toHaveLength(1)
  })
})
