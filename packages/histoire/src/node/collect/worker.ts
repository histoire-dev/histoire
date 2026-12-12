// Capture Node's Event classes before Vite/Vitest dependencies can install DOM globals in this persistent collection worker.
import '../dom/native-events.js'

// eslint-disable-next-line perfectionist/sort-imports -- This type import must remain after the required runtime import.
import type { ServerRunPayload, ServerStory, ServerStoryFile } from '@histoire/shared'
import type { MessagePort } from 'node:worker_threads'
import type { FetchFunction, ResolveIdFunction } from 'vite-node'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'
import { parentPort } from 'node:worker_threads'
import { createBirpc } from 'birpc'
import { dirname, resolve } from 'pathe'
import pc from 'picocolors'
import { ModuleCacheMap, ViteNodeRunner } from 'vite-node/client'
import { createDomEnv } from '../dom/env.js'
import { formatCollectCrash, toCloneableError } from './errors.js'
import { sanitizeCollectedMeta } from './meta.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

export interface Payload {
  root: string
  base: string
  port: MessagePort
  storyFile: ServerStoryFile
  /** Captured cache revision; task-port delivery happens before story execution. */
  invalidation?: {
    /** Monotonic revision within this context-owned worker pool. */
    revision: number
    /** Bounded set of changed project modules. */
    files: string[]
    /** Last revision requiring a full reset, including unresolved setup imports. */
    resetRevision: number
  }
}

export interface ReturnData {
  storyData: ServerStory[]
}

const _moduleCache = new ModuleCacheMap()
let _runner: ViteNodeRunner
let _rpc: ReturnType<typeof createBirpc<{
  fetchModule: FetchFunction
  resolveId: ResolveIdFunction
}>>
let _invalidationRevision = -1
/** Story file of the latest task, so late async failures can be attributed. */
let _currentStoryPath: string | undefined

// App code (e.g. Nuxt plugins opening sockets) can fail asynchronously and
// crash this worker. The error reaching the main thread lacks the story file,
// and non-native errors (jsdom DOMException) arrive there as `{}`.
process.on('unhandledRejection', (reason) => {
  // Still crash like Node's default mode, with a native error that survives cloning.
  throw toCloneableError(reason)
})
process.on('uncaughtExceptionMonitor', (error) => {
  console.error(pc.red(formatCollectCrash(error, _currentStoryPath)))
})

// Cleanup module cache
parentPort.on('message', (message) => {
  if (message?.kind === 'hst:invalidate') {
    _moduleCache.delete(message.file)
  }
})

export default async (payload: Payload): Promise<ReturnData> => {
  const startTime = performance.now()
  process.env.HST_COLLECT = 'true'
  _currentStoryPath = payload.storyFile.relativePath

  _rpc = createBirpc<{
    fetchModule: FetchFunction
    resolveId: ResolveIdFunction
  }>({}, {
    post: data => payload.port.postMessage(data),
    on: data => payload.port.on('message', data),
  })

  const runner = _runner ?? (_runner = new ViteNodeRunner({
    root: payload.root,
    base: payload.base,
    moduleCache: _moduleCache,
    fetchModule(id) {
      return _rpc.fetchModule(id)
    },
    resolveId(id, importer) {
      return _rpc.resolveId(id, importer)
    },
  }))

  const { destroy: destroyDomEnv } = createDomEnv(payload.base)

  try {
    const el = window.document.createElement('div')

    const beforeExecuteTime = performance.now()
    // Tinypool may defer parentPort invalidations while its idle worker blocks.
    // Apply the task's captured changes first, including importing story modules.
    if (payload.invalidation && payload.invalidation.revision !== _invalidationRevision) {
      if (_invalidationRevision < payload.invalidation.resetRevision) {
        _moduleCache.clear()
      }
      else {
        _moduleCache.invalidateDepTree(payload.invalidation.files)
      }
      _invalidationRevision = payload.invalidation.revision
    }
    // Explicit recollection and virtual Markdown updates also require fresh target
    // imports when there was no physical watcher event.
    _moduleCache.delete(payload.storyFile.moduleId)
    _moduleCache.delete(`\0${payload.storyFile.moduleId}`)
    // Mount app to collect stories/variants
    const { run } = (await runner.executeFile(resolve(__dirname, './run.js'))) as { run: (payload: ServerRunPayload) => Promise<any> }
    const afterExecuteTime = performance.now()
    const storyData: ServerStory[] = []
    await run({
      file: payload.storyFile,
      storyData,
      el,
    })
    const afterRunTime = performance.now()

    if (payload.storyFile.markdownFile) {
      const el = document.createElement('div')
      el.innerHTML = payload.storyFile.markdownFile.html
      const text = el.textContent
      storyData.forEach((s) => {
        s.docsText = text
      })
    }

    const endTime = performance.now()
    console.log(pc.dim(`${payload.storyFile.relativePath} ${Math.round(endTime - startTime)}ms (setup:${Math.round(beforeExecuteTime - startTime)}ms, execute:${Math.round(afterExecuteTime - beforeExecuteTime)}ms, run:${Math.round(afterRunTime - afterExecuteTime)}ms)`))

    return {
      // Structured clone of the result would reject framework values left in `meta`.
      storyData: sanitizeCollectedMeta(storyData),
    }
  }
  catch (e) {
    throw toCloneableError(e)
  }
  finally {
    // Failed story imports cannot leave DOM globals or a transferred RPC port
    // behind for the next collection in this same project-owned worker.
    destroyDomEnv()
    payload.port.close()
  }
}
