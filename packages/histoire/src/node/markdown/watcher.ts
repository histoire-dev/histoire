import type { Context } from '../context.js'
import chokidar from 'chokidar'
import micromatch from 'micromatch'
import { relative, resolve } from 'pathe'
import { withCleanupDeadline } from '../runtime/cleanup.js'
import { getContextRegistry } from '../runtime/registry.js'
import { waitForRuntimeWork } from '../runtime/wait.js'
import { onStoryChange, onStoryListChange } from '../stories.js'
import { createStoryIgnore } from '../util/story-ignore.js'
import { watchExternalSiblings } from './external-siblings.js'
import { createMarkdownFileManager } from './files.js'
import { assertMarkdownActive } from './highlighter.js'
import { createMarkdownRendererWithPlugins } from './renderer.js'

/** Watches Markdown through an ordered queue owned by this context generation. */
export async function createMarkdownFilesWatcher(ctx: Context, signal?: AbortSignal) {
  const md = await createMarkdownRendererWithPlugins(ctx)
  signal?.throwIfAborted()
  assertMarkdownActive(ctx)
  let stopped = false
  let ready = false
  let initialError: unknown
  let pending = Promise.resolve()
  let closing: Promise<void> | undefined
  const revisions = new Map<string, number>()
  /** Prevents late jobs from publishing after shutdown or startup cancellation. */
  function active() {
    return !stopped && !signal?.aborted && !getContextRegistry(ctx).cleanup.isClosing
  }
  const manager = createMarkdownFileManager(ctx, md, active)
  const isIgnored = createStoryIgnore(ctx)
  const watcher = chokidar.watch('.', {
    cwd: ctx.root,
    ignored: (path, stats) => {
      if (isIgnored(path)) return true
      // Chokidar passes absolute paths here. Match them relative to the root, like event paths:
      // `**` skips dot segments, so a root below a hidden directory (`~/.cache/...`, worktrees in
      // `.claude/worktrees/...`) would otherwise hide every document.
      if (micromatch.isMatch(relative(ctx.root, resolve(ctx.root, path)), '**/*.story.md')) return false
      return stats?.isFile()
    },
  })
  let rejectScan: (error: unknown) => void
  const scanned = new Promise<void>((resolve, reject) => {
    rejectScan = reject
    watcher.once('ready', resolve)
    watcher.once('error', reject)
  })
  void scanned.catch(() => {})

  /** Observes failures without poisoning subsequent watcher jobs. */
  function report(error: unknown) {
    if (!active()) return
    if (!ready) initialError ??= error
    else console.error(error)
  }
  /** Serializes updates, removals, association changes and initial rendering. */
  function enqueue(action: () => unknown | Promise<unknown>) {
    if (!active()) return
    pending = pending.then(async () => {
      if (active()) await action()
    }).catch(report)
  }
  /** Invalidates an in-flight edit when a newer event for its path is admitted. */
  function changed(file: string, removed = false) {
    if (!active()) return
    const revision = (revisions.get(file) ?? 0) + 1
    revisions.set(file, revision)
    const current = () => active() && revisions.get(file) === revision
    enqueue(() => current() && (removed ? manager.remove(file) : manager.update(file, current)))
  }
  const external = watchExternalSiblings(ctx, isIgnored, changed)
  const offStoryChange = onStoryChange(ctx, (file) => {
    if (!file) {
      return
    }
    external.include(file)
    enqueue(manager.reconcile)
  })
  const offStoryList = onStoryListChange(ctx, () => {
    external.refresh()
    enqueue(manager.reconcile)
  })
  /** Closes admission and listeners before draining already owned asynchronous work. */
  function stop() {
    if (!closing) {
      stopped = true
      revisions.clear()
      external.stop()
      offStoryChange()
      offStoryList()
      signal?.removeEventListener('abort', onAbort)
      rejectScan(new Error('Markdown watcher closed before initial scan'))
      closing = withCleanupDeadline(Promise.all([watcher.close(), pending]).then(() => {}))
    }
    return closing
  }
  /** Starts teardown immediately on cancellation; the owner observes its result. */
  function onAbort() {
    void stop().catch(() => {})
  }
  getContextRegistry(ctx).cleanup.add(stop)
  signal?.addEventListener('abort', onAbort, { once: true })
  /** Rename and unlink notifications can arrive without scan stats. */
  function projectChanged(file: string, removed = false) {
    if (micromatch.isMatch(file, '**/*.story.md')) {
      changed(file, removed)
    }
  }
  watcher.on('add', file => projectChanged(file))
    .on('change', file => projectChanged(file))
    .on('unlink', file => projectChanged(file, true))
    .on('error', report)
  try {
    await waitForRuntimeWork(scanned, signal)
    await pending
    if (initialError) throw initialError
    enqueue(manager.finishInitialScan)
    // Publication may enqueue a reconciliation, or another filesystem event
    // may arrive during grammar loading. Readiness includes that queued work.
    let drained: Promise<void>
    do {
      drained = pending
      await waitForRuntimeWork(drained, signal)
    } while (drained !== pending)
    if (initialError) throw initialError
    if (!active()) throw new Error('Project runtime closed')
    ready = true
    return { stop }
  }
  catch (error) {
    await stop()
    throw error
  }
}
