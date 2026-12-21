/**
 * Runtime performance stats DTOs (`--stats`). Type-and-validator only, so the dev parent
 * can import it without loading runtime or sampling code.
 */

/** Memory usage snapshot in bytes. */
export interface ProcessMemoryDto {
  rss: number
  heapUsed: number
  heapTotal: number
  external: number
  arrayBuffers: number
}

/** I/O counters and optional Linux `/proc/self/io` byte totals and rates. */
export interface ProcessIoDto {
  /** Total bytes read (`rchar` on Linux), when available. */
  readBytes?: number
  /** Total bytes written (`wchar` on Linux), when available. */
  writeBytes?: number
  /** Read throughput in bytes/sec over the last sample interval, when available. */
  readRateBps?: number
  /** Write throughput in bytes/sec over the last sample interval, when available. */
  writeRateBps?: number
  /** Actual storage bytes read (`read_bytes` on Linux), when available. */
  diskReadBytes?: number
  /** Actual storage bytes written (`write_bytes` on Linux), when available. */
  diskWriteBytes?: number
  /** Cross-platform filesystem input block operations (`process.resourceUsage().fsRead`). */
  fsRead: number
  /** Cross-platform filesystem output block operations (`process.resourceUsage().fsWrite`). */
  fsWrite: number
}

/** Single-process CPU, memory, I/O and runtime snapshot. */
export interface ProcessStatsDto {
  pid: number
  /** Combined user + system CPU utilization percentage over the last sample window. */
  cpuPercent: number
  userCpuPercent: number
  systemCpuPercent: number
  memory: ProcessMemoryDto
  io: ProcessIoDto
  /** Event loop p99 delay in milliseconds, when available. */
  eventLoopLagMs?: number
  /** OS thread count (`/proc/self/status` on Linux), when available. */
  threads?: number
  /** Active Vite module graph size (runtime child only). */
  viteModules?: number
  /** Process uptime in milliseconds. */
  uptimeMs: number
}

/** Result of `stats.get`. */
export interface RuntimeStatsDto {
  runtime: ProcessStatsDto
}

/** Operations added by the stats domain. */
export interface StatsOperations {
  'stats.get': { args: Record<string, never>, result: RuntimeStatsDto }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isOptionalNumber(value: unknown): boolean {
  return value === undefined || isFiniteNumber(value)
}

/**
 * Validates a process stats object.
 * @param value Candidate payload.
 */
export function isProcessStats(value: unknown): value is ProcessStatsDto {
  if (!value || typeof value !== 'object') return false
  const dto = value as Record<string, unknown>
  if (!isFiniteNumber(dto.pid) || !isFiniteNumber(dto.cpuPercent) || !isFiniteNumber(dto.userCpuPercent) || !isFiniteNumber(dto.systemCpuPercent) || !isFiniteNumber(dto.uptimeMs)) return false
  if (!isOptionalNumber(dto.eventLoopLagMs) || !isOptionalNumber(dto.threads) || !isOptionalNumber(dto.viteModules)) return false
  const memory = dto.memory as Record<string, unknown> | undefined
  if (!memory || typeof memory !== 'object' || !isFiniteNumber(memory.rss) || !isFiniteNumber(memory.heapUsed) || !isFiniteNumber(memory.heapTotal) || !isFiniteNumber(memory.external) || !isFiniteNumber(memory.arrayBuffers)) return false
  const io = dto.io as Record<string, unknown> | undefined
  if (!io || typeof io !== 'object' || !isFiniteNumber(io.fsRead) || !isFiniteNumber(io.fsWrite)) return false
  return isOptionalNumber(io.readBytes) && isOptionalNumber(io.writeBytes) && isOptionalNumber(io.readRateBps) && isOptionalNumber(io.writeRateBps) && isOptionalNumber(io.diskReadBytes) && isOptionalNumber(io.diskWriteBytes)
}

/**
 * Validates an untrusted `stats.get` reply in the parent; anything else is discarded.
 * @param value Candidate payload.
 */
export function isRuntimeStats(value: unknown): value is RuntimeStatsDto {
  if (!value || typeof value !== 'object') return false
  return isProcessStats((value as Record<string, unknown>).runtime)
}
