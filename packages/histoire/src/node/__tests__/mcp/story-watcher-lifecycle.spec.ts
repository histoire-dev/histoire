import { rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { onStoryChange, onStoryListChange, watchStories } from '../../stories.js'
import { useTempDir } from '../utils/with-temp-dir.js'

describe('story watcher lifecycle', () => {
  const cleanups: (() => Promise<unknown>)[] = []
  afterEach(async () => {
    vi.useRealTimers()
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup()
  })

  /** Temporary project with one registered story and matching support plugin. */
  async function project() {
    const root = await useTempDir('histoire-story-watch-')
    await writeFile(join(root, 'initial.story.vue'), '<template><Story /></template>')
    return {
      root,
      storyFiles: [],
      config: { storyMatch: ['**/*.story.vue'], storyIgnored: [], supportMatch: [{ patterns: ['**/*.vue'], pluginIds: ['vue'] }] },
    } as any
  }

  it('reports initial scan complete and cancels delayed add feedback when closed', async () => {
    const ctx = await project()
    const changed = vi.fn()
    const off = onStoryChange(ctx, changed)
    cleanups.push(async () => off())
    const watcher = await watchStories(ctx)
    cleanups.push(() => watcher.close())
    await watcher.ready
    expect(ctx.storyFiles.map((file: any) => file.relativePath)).toEqual(['initial.story.vue'])
    // An add after the initial scan schedules a delayed change; closing must cancel it.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await writeFile(join(ctx.root, 'late.story.vue'), '<template><Story /></template>')
    watcher.emit('add', 'late.story.vue')
    await watcher.close()
    await watcher.close()
    vi.advanceTimersByTime(500)
    expect(changed).not.toHaveBeenCalled()
  })

  it('publishes initial inventory without a delayed change and reports later additions', async () => {
    const ctx = await project()
    const changed = vi.fn()
    const off = onStoryChange(ctx, changed)
    cleanups.push(async () => off())
    await writeFile(join(ctx.root, 'during.story.vue'), '<template><Story /></template>')
    const watcher = await watchStories(ctx)
    cleanups.push(() => watcher.close())
    // An add observed during scanning is inventory for the first collection.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    watcher.emit('add', 'during.story.vue')
    await watcher.ready
    expect(ctx.storyFiles.map((file: any) => file.relativePath).sort()).toEqual(['during.story.vue', 'initial.story.vue'])
    vi.advanceTimersByTime(500)
    vi.useRealTimers()
    expect(changed).not.toHaveBeenCalled()
    await writeFile(join(ctx.root, 'later.story.vue'), '<template><Story /></template>')
    await vi.waitFor(() => expect(changed).toHaveBeenCalledOnce())
    expect(changed.mock.calls[0][0].relativePath).toBe('later.story.vue')
  })

  it('settles an empty physical inventory for automatic-only books', async () => {
    const ctx = await project()
    ctx.config.storyMatch = []
    const watcher = await watchStories(ctx)
    cleanups.push(() => watcher.close())
    await watcher.ready
    expect(ctx.storyFiles).toEqual([])
  })

  it('keeps different roots independently watched and rejects duplicate context watchers', async () => {
    const firstContext = await project()
    const first = await watchStories(firstContext)
    cleanups.push(() => first.close())
    await first.ready
    const secondContext = await project()
    await expect(watchStories(firstContext)).rejects.toThrow('already owns this context')
    const second = await watchStories(secondContext)
    cleanups.push(() => second.close())
    await second.ready
    expect(secondContext.storyFiles).toHaveLength(1)
    await first.close()
    expect(secondContext.storyFiles).toHaveLength(1)
  })

  it('ignores unmatched/ignored event paths and never recollects on unknown unlink', async () => {
    const ctx = await project()
    ctx.config.storyIgnored = ['**/ignored.story.vue']
    ctx.config.supportMatch[0].patterns.push('**/*.js')
    await writeFile(join(ctx.root, 'helper.js'), 'export default {}')
    await writeFile(join(ctx.root, 'ignored.story.vue'), '<template><Story /></template>')
    const changed = vi.fn()
    const off = onStoryListChange(ctx, changed)
    cleanups.push(async () => off())
    const watcher = await watchStories(ctx)
    cleanups.push(() => watcher.close())
    await watcher.ready
    // Chokidar can report paths without stats during optimizer renames. The
    // collection boundary must enforce membership independently of that scan.
    watcher.emit('add', 'helper.js')
    watcher.emit('add', 'ignored.story.vue')
    watcher.emit('unlink', 'optimizer/deps.js')
    expect(ctx.storyFiles.map((file: any) => file.relativePath)).toEqual(['initial.story.vue'])
    expect(changed).not.toHaveBeenCalled()
    await rm(join(ctx.root, 'initial.story.vue'))
    await vi.waitFor(() => expect(changed).toHaveBeenCalledOnce())
    expect(ctx.storyFiles).toHaveLength(0)
  })

  it('settles failed initial registration as readiness failure rather than escaping watcher callback', async () => {
    const ctx = await project()
    ctx.config.supportMatch = []
    const watcher = await watchStories(ctx)
    cleanups.push(() => watcher.close())
    await expect(watcher.ready).rejects.toThrow('No support plugin found')
    await watcher.close()
  })
})
