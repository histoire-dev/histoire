import type { HistoireProjectTestCollectionResult } from '@histoire/protocol'
import type { HistoireTestRunSummary } from '@histoire/shared'
import type { Context } from '../context.js'
import type { ExecutionService } from '../runtime/execution-service.js'
import type { ExecutionTask } from '../runtime/execution-types.js'
import type { CollectHistoireTestsOptions, RunHistoireTestsOptions } from './types.js'
import { HistoireSdkError } from '@histoire/protocol'
import { getRuntimeCatalogForContext } from '../runtime/catalog/attachment.js'
import { getEmbedSourceId } from '../virtual/embed/identity.js'
import { collectGenerationTests } from './collection-task.js'
import { createTestContextSnapshot } from './context-snapshot.js'
import { captureTestCollectionGeneration, getKnownEmptyTestStories } from './eligibility/index.js'

/** Capture detached metadata before queueing; acquire runner only at lane head. */
export function createHistoireTestTask(ctx: Context, options: Pick<RunHistoireTestsOptions, 'storyId' | 'variantId' | 'onRunProgress'>): ExecutionTask<HistoireTestRunSummary> {
  return createTestOperationTask(ctx, options, 'run') as ExecutionTask<HistoireTestRunSummary>
}

/** Definition collection shares captured source identity and server execution lane. */
export function createHistoireTestCollectionTask(ctx: Context, options: Pick<CollectHistoireTestsOptions, 'storyId' | 'onProgress' | 'force'>): ExecutionTask<HistoireProjectTestCollectionResult> {
  return createTestOperationTask(ctx, options, 'collect') as ExecutionTask<HistoireProjectTestCollectionResult>
}

/** Both operation kinds validate source ownership before acquisition and completion. */
function createTestOperationTask(ctx: Context, options: Pick<CollectHistoireTestsOptions, 'storyId' | 'variantId' | 'onProgress' | 'onRunProgress' | 'force'>, operation: 'run' | 'collect'): ExecutionTask<HistoireTestRunSummary | HistoireProjectTestCollectionResult> {
  const snapshot = createTestContextSnapshot(ctx)
  const catalog = getRuntimeCatalogForContext(ctx)?.catalog
  const source = catalog?.current
  if (operation === 'collect' && source) {
    const order = new Map(source.stories.map((story, index) => [story.id, index]))
    snapshot.storyFiles.sort((left, right) => (order.get(left.story?.id) ?? Infinity) - (order.get(right.story?.id) ?? Infinity))
  }
  /** Captured source must still own both lane-head admission and completion. */
  function assertSourceOwner() {
    if (catalog && (!source || catalog.current !== source || catalog.updating)) {
      throw new HistoireSdkError('RUNTIME_CHANGED', 'Test source owner changed')
    }
  }
  return {
    validate: assertSourceOwner,
    async run(signal) {
      assertSourceOwner()
      if (operation === 'collect') return collectGenerationTests(ctx, snapshot, source, options, assertSourceOwner, signal)
      const { runHistoireTests } = await import('./index.js')
      // Only a live graph proof can safely omit variants without mounting them.
      const generation = captureTestCollectionGeneration(ctx)
      const knownEmptyStoryIds = await getKnownEmptyTestStories(ctx, options.storyId, signal)
      assertSourceOwner()
      generation?.assertCurrent()
      const result = await runHistoireTests(snapshot, { knownEmptyStoryIds, storyId: options.storyId, variantId: options.variantId, onRunProgress: options.onRunProgress, skipStoryScan: true, signal, strictCleanup: true, isolate: true, maxRetries: 0 })
      assertSourceOwner()
      if (knownEmptyStoryIds.length) generation?.assertCurrent()
      // UI/SDK consumers admit work under the portable book identity, not the
      // private runtime-controller project ID. Revision remains admission-owned.
      return source && result.execution ? { ...result, execution: { ...result.execution, sourceId: getEmbedSourceId(snapshot.root), epoch: source.epoch, revision: source.revision } } : result
    },
  }
}

/** Common UI/MCP submission adapter; queue retains runner ownership through confirmed teardown. */
export function enqueueHistoireTestRun(execution: ExecutionService, ctx: Context, options: Pick<CollectHistoireTestsOptions, 'storyId' | 'variantId' | 'onProgress' | 'onRunProgress' | 'force'>, isActive = () => true, operation: 'run' | 'collect' = 'run') {
  const task = operation === 'collect' ? createHistoireTestCollectionTask(ctx, options) : createHistoireTestTask(ctx, options)
  return execution.enqueue<HistoireTestRunSummary | HistoireProjectTestCollectionResult>({ ...task, validate() {
    task.validate?.()
    if (!isActive()) throw new Error('Project runtime closed')
  } })
}
