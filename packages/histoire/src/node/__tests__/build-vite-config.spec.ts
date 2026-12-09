import type { Context } from '../context.js'
import { describe, expect, it } from 'vitest'
import { createBuildChunkOutput } from '../build/chunks.js'

/** Static import edges of the fake module graph; ids absent here are unknown to the bundler. */
const imports: Record<string, string[]> = {
  '/node_modules/vue/index.js': [],
  '/node_modules/ui/index.js': ['/node_modules/vue/index.js'],
  '/node_modules/ui-themed/index.js': ['/node_modules/vue/index.js', '/virtual/theme.js'],
  '/virtual/theme.js': ['/story.vue'],
  '/story.vue': [],
  '/node_modules/shiki/index.js': [],
  '/node_modules/custom/index.js': [],
  '/node_modules/@histoire/protocol/index.js': [],
  '/node_modules/fuse.js/index.js': [],
  '/node_modules/orphan/index.js': ['/node_modules/unknown/index.js'],
}

/** Builds the chunk classifier of either Vite flavor against the fake graph. */
function classifier(config: Partial<Context['config']> = {}) {
  const output = createBuildChunkOutput({ config: { embed: { enabled: false }, ...config } } as Context)
  const classify = (output.codeSplitting?.groups[0].name ?? output.manualChunks!) as (id: string, graph: unknown) => string | null | undefined
  const graph = { getModuleInfo: (id: string) => id in imports ? { importedIds: imports[id] } : null }
  return (id: string) => classify(id, graph) ?? undefined
}

describe('static build chunk classification', () => {
  it('shares dependency-closed node_modules in the vendor chunk', () => {
    const classify = classifier()
    expect(classify('/node_modules/vue/index.js')).toBe('vendor')
    expect(classify('/node_modules/ui/index.js')).toBe('vendor')
  })

  it('keeps vendors importing generated project modules, project modules and unknown closures out', () => {
    const classify = classifier()
    expect(classify('/node_modules/ui-themed/index.js')).toBeUndefined()
    expect(classify('/story.vue')).toBeUndefined()
    expect(classify('/node_modules/orphan/index.js')).toBeUndefined()
  })

  it('leaves lazy engines and user-excluded packages in their natural chunks', () => {
    const classify = classifier({ build: { excludeFromVendorsChunk: ['custom'] } as any })
    expect(classify('/node_modules/shiki/index.js')).toBeUndefined()
    expect(classify('/node_modules/custom/index.js')).toBeUndefined()
    expect(classify('/node_modules/vue/index.js')).toBe('vendor')
  })

  it('isolates portable embed data only when embedding is enabled', () => {
    const enabled = classifier({ embed: { enabled: true } as any })
    expect(enabled('/node_modules/@histoire/protocol/index.js')).toBe('embed-data')
    expect(enabled('/node_modules/fuse.js/index.js')).toBe('embed-data')
    expect(classifier()('/node_modules/@histoire/protocol/index.js')).toBe('vendor')
  })
})
