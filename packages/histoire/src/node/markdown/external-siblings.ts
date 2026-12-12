import type { ServerStoryFile } from '@histoire/shared'
import type { Context } from '../context.js'
import { existsSync } from 'node:fs'
import { normalize, resolve } from 'pathe'
import { getContextRegistry } from '../runtime/registry.js'
import { siblingMarkdownPath } from './association.js'

/** Only physical stories selected outside the project can contribute external docs. */
export function watchExternalSiblings(ctx: Context, isIgnored: (path: string) => boolean, changed: (path: string, removed?: boolean) => void) {
  const watcher = getContextRegistry(ctx).storyWatcher
  const siblings = new Set<string>()

  /** Both one-shot builds and dev startup have already discovered physical stories. */
  function include(story: ServerStoryFile, previous?: Set<string>) {
    if (story.virtual || story.fileOrigin !== 'external') {
      return
    }
    const path = siblingMarkdownPath(story.relativePath)
    if (!path || siblings.has(path) || isIgnored(path)) {
      return
    }
    // Delayed notifications may refer to a story already removed from the inventory.
    if (!previous && !ctx.storyFiles.includes(story)) {
      return
    }
    siblings.add(path)
    if (!previous?.has(path) && existsSync(resolve(ctx.root, path))) {
      changed(path)
    }
  }

  /** External docs lose their admission with the last matching story. */
  function refresh() {
    const previous = new Set(siblings)
    siblings.clear()
    for (const story of ctx.storyFiles) include(story, previous)
    for (const path of previous) {
      if (!siblings.has(path)) {
        changed(path, true)
      }
    }
  }

  /** The story watcher already covers external roots, including newly created docs. */
  function onEvent(event: string, file: string) {
    if (!file.endsWith('.story.md') || (event !== 'add' && event !== 'change' && event !== 'unlink')) {
      return
    }
    const path = normalize(file)
    if (siblings.has(path)) {
      changed(path, event === 'unlink')
    }
  }

  refresh()
  watcher?.on('all', onEvent)
  return {
    include,
    refresh,
    /** Detaches from the independently owned story watcher. */
    stop: () => watcher?.off('all', onEvent),
  }
}
