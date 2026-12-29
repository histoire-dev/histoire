import type { ProcessStatsDto } from '../protocol/stats.js'
import type { TerminalViewHost } from '../views/registry.js'
import { createStatsClient } from './client.js'
import { buildStatsLines, formatPanelStats } from './format.js'
import { createProcessStatsSampler } from './sampler.js'

/** Minimum interval between parent/runtime samples so rapid repaints stay cheap. */
const SAMPLE_INTERVAL_MS = 1000

/** Handle returned by {@link attachStats}. */
export interface StatsAttachment {
  /** Formatted one-line stats summary for the dedicated panel row. */
  panelLine: () => string
  /** Disposes timers, subscriptions and info section. */
  dispose: () => void
}

/**
 * Attaches live CPU, memory and I/O stats to the main TUI panel and Session info (`i`) view.
 * Activated only when `--stats` is passed so default dev sessions incur zero sampling overhead.
 * @param host View host.
 * @returns Panel line provider and cleanup callback.
 */
export function attachStats(host: TerminalViewHost): StatsAttachment {
  const sampler = createProcessStatsSampler()
  const client = createStatsClient(host.bridge, host.progress, () => host.requestRender())
  let parentSnapshot: ProcessStatsDto = sampler.sample()
  let lastSampleAt = Date.now()
  let reading = false
  let disposed = false

  function maybeRefresh() {
    if (disposed) return
    const now = Date.now()
    if (now - lastSampleAt < SAMPLE_INTERVAL_MS) return
    lastSampleAt = now
    parentSnapshot = sampler.sample()
    if (reading || host.progress.snapshot().status !== 'ready') return
    reading = true
    void client.refresh().finally(() => {
      reading = false
    })
  }

  const stopProgress = host.progress.subscribe((snapshot) => {
    if (snapshot.status === 'ready' && !reading && !disposed) {
      reading = true
      void client.refresh().finally(() => {
        reading = false
      })
    }
  })

  const removeSection = host.addInfoSection(() => {
    maybeRefresh()
    const { value, problem } = client.current()
    return {
      title: 'Performance',
      lines: buildStatsLines({ parent: parentSnapshot, runtime: value?.runtime, problem }),
    }
  })

  return {
    panelLine() {
      maybeRefresh()
      return formatPanelStats(parentSnapshot, client.current().value?.runtime)
    },
    dispose() {
      disposed = true
      stopProgress()
      removeSection()
      sampler.dispose()
    },
  }
}
