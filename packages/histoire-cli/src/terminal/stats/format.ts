import type { ProcessStatsDto } from '../protocol/stats.js'

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const

/** Formats a byte count into a compact human-readable string (base-1024). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit++
  }
  const precision = unit === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2
  return `${value.toFixed(precision)} ${UNITS[unit]}`
}

/** Formats a byte rate into a compact throughput string. */
export function formatRate(bytesPerSec: number): string {
  return `${formatBytes(bytesPerSec)}/s`
}

/** Formats a CPU percentage with one decimal place. */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0.0%'
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)}%`
}

/**
 * Formats a compact one-line summary for the pinned TUI panel.
 * Combines CLI parent and runtime child when the runtime is active.
 * @param parent CLI/proxy process stats.
 * @param runtime Runtime child process stats, if available.
 */
export function formatPanelStats(parent: ProcessStatsDto, runtime?: ProcessStatsDto): string {
  if (!runtime) {
    return `CPU ${formatPercent(parent.cpuPercent)} · MEM ${formatBytes(parent.memory.rss)}`
  }
  const cpu = parent.cpuPercent + runtime.cpuPercent
  const rss = parent.memory.rss + runtime.memory.rss
  const heap = runtime.memory.heapUsed
  const parts = [
    `CPU ${formatPercent(cpu)}`,
    `MEM ${formatBytes(rss)} (heap ${formatBytes(heap)})`,
  ]
  if (runtime.io.readRateBps !== undefined && runtime.io.writeRateBps !== undefined) {
    const readRate = (parent.io.readRateBps ?? 0) + runtime.io.readRateBps
    const writeRate = (parent.io.writeRateBps ?? 0) + runtime.io.writeRateBps
    parts.push(`IO R ${formatRate(readRate)} · W ${formatRate(writeRate)}`)
  }
  else {
    const fsRead = parent.io.fsRead + runtime.io.fsRead
    const fsWrite = parent.io.fsWrite + runtime.io.fsWrite
    parts.push(`IO R ${fsRead} · W ${fsWrite} ops`)
  }
  return parts.join(' · ')
}

function formatProcessBlock(label: string, stats: ProcessStatsDto): string[] {
  const tag = stats.threads !== undefined ? `${label} (PID ${stats.pid}, ${stats.threads}T)` : `${label} (PID ${stats.pid})`
  const lag = stats.eventLoopLagMs !== undefined ? ` · lag ${stats.eventLoopLagMs.toFixed(1)}ms` : ''
  const vite = stats.viteModules !== undefined ? ` · Vite ${stats.viteModules} mods` : ''
  const summary = `${tag}  CPU ${formatPercent(stats.cpuPercent)}${lag} · RSS ${formatBytes(stats.memory.rss)} (heap ${formatBytes(stats.memory.heapUsed)}/${formatBytes(stats.memory.heapTotal)})${vite}`
  const ioLine = stats.io.readBytes !== undefined && stats.io.writeBytes !== undefined
    ? `  I/O R ${formatBytes(stats.io.readBytes)} (${formatRate(stats.io.readRateBps ?? 0)}) · W ${formatBytes(stats.io.writeBytes)} (${formatRate(stats.io.writeRateBps ?? 0)}) · Ext ${formatBytes(stats.memory.external)}`
    : `  I/O fsRead ${stats.io.fsRead} · fsWrite ${stats.io.fsWrite} ops · Ext ${formatBytes(stats.memory.external)}`
  return [summary, ioLine]
}

/**
 * Builds lines for the `Performance` section in the Session info (`i`) view.
 * @param input Snapshot inputs.
 * @param input.parent CLI/proxy process stats.
 * @param input.runtime Runtime child process stats, if available.
 * @param input.problem Error description when runtime stats could not be read.
 */
export function buildStatsLines(input: { parent: ProcessStatsDto, runtime?: ProcessStatsDto, problem?: string }): string[] {
  const lines: string[] = []
  if (input.runtime) {
    lines.push(...formatProcessBlock('Runtime', input.runtime))
  }
  else {
    lines.push(`Runtime     ${input.problem ?? 'Waiting for runtime'}`)
  }
  lines.push(...formatProcessBlock('CLI / Proxy', input.parent))
  return lines
}
