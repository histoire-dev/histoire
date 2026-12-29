import type { ProcessIoDto, ProcessStatsDto } from '../protocol/stats.js'
import { readFileSync } from 'node:fs'
import { monitorEventLoopDelay, performance } from 'node:perf_hooks'

/** Parsed fields from Linux `/proc/self/io`. */
export interface ProcIoCounters {
  readBytes: number
  writeBytes: number
  diskReadBytes: number
  diskWriteBytes: number
}

/**
 * Parses `/proc/self/io` key-value lines into numeric byte totals.
 * @param raw Text contents of `/proc/self/io`.
 */
export function parseProcIo(raw: string): ProcIoCounters | undefined {
  let readBytes: number | undefined
  let writeBytes: number | undefined
  let diskReadBytes: number | undefined
  let diskWriteBytes: number | undefined
  for (const line of raw.split('\n')) {
    const colon = line.indexOf(':')
    if (colon === -1) continue
    const key = line.slice(0, colon).trim()
    const value = Number(line.slice(colon + 1).trim())
    if (!Number.isFinite(value)) continue
    if (key === 'rchar') readBytes = value
    else if (key === 'wchar') writeBytes = value
    else if (key === 'read_bytes') diskReadBytes = value
    else if (key === 'write_bytes') diskWriteBytes = value
  }
  if (readBytes === undefined || writeBytes === undefined) return undefined
  return {
    readBytes,
    writeBytes,
    diskReadBytes: diskReadBytes ?? 0,
    diskWriteBytes: diskWriteBytes ?? 0,
  }
}

/**
 * Parses the `Threads:` count from Linux `/proc/self/status`.
 * @param raw Text contents of `/proc/self/status`.
 */
export function parseProcThreads(raw: string): number | undefined {
  const match = /^Threads:\s*(\d+)/m.exec(raw)
  if (!match) return undefined
  const count = Number(match[1])
  return Number.isFinite(count) ? count : undefined
}

function readLinuxProcIo(): ProcIoCounters | undefined {
  if (process.platform !== 'linux') return undefined
  try {
    return parseProcIo(readFileSync('/proc/self/io', 'utf8'))
  }
  catch {
    return undefined
  }
}

function readLinuxThreads(): number | undefined {
  if (process.platform !== 'linux') return undefined
  try {
    return parseProcThreads(readFileSync('/proc/self/status', 'utf8'))
  }
  catch {
    return undefined
  }
}

/** Stateful sampler measuring CPU %, memory, I/O rates and event loop lag for the current process. */
export interface ProcessStatsSampler {
  /** Captures a fresh snapshot, computing rates against the previous sample. */
  sample: (extra?: { viteModules?: number }) => ProcessStatsDto
  /** Stops the event-loop delay monitor. */
  dispose: () => void
}

/** Creates a process stats sampler for the current Node.js process. */
export function createProcessStatsSampler(): ProcessStatsSampler {
  let prevCpu = process.cpuUsage()
  let prevTimeMs = performance.now()
  let prevIo = readLinuxProcIo()
  const histogram = monitorEventLoopDelay({ resolution: 10 })
  histogram.enable()
  let disposed = false

  function sample(extra?: { viteModules?: number }): ProcessStatsDto {
    const nowMs = performance.now()
    const elapsedMs = Math.max(nowMs - prevTimeMs, 1)
    const elapsedUs = elapsedMs * 1000
    const cpuDelta = process.cpuUsage(prevCpu)
    prevCpu = process.cpuUsage()
    prevTimeMs = nowMs

    const userCpuPercent = Math.max(0, (cpuDelta.user / elapsedUs) * 100)
    const systemCpuPercent = Math.max(0, (cpuDelta.system / elapsedUs) * 100)
    const cpuPercent = userCpuPercent + systemCpuPercent

    const mem = process.memoryUsage()
    const res = process.resourceUsage()
    const procIo = readLinuxProcIo()
    const io: ProcessIoDto = {
      fsRead: res.fsRead,
      fsWrite: res.fsWrite,
    }
    if (procIo) {
      io.readBytes = procIo.readBytes
      io.writeBytes = procIo.writeBytes
      io.diskReadBytes = procIo.diskReadBytes
      io.diskWriteBytes = procIo.diskWriteBytes
      if (prevIo) {
        const dtSec = elapsedMs / 1000
        io.readRateBps = Math.max(0, (procIo.readBytes - prevIo.readBytes) / dtSec)
        io.writeRateBps = Math.max(0, (procIo.writeBytes - prevIo.writeBytes) / dtSec)
      }
      prevIo = procIo
    }

    const p99Ns = histogram.percentile(99)
    const eventLoopLagMs = Number.isFinite(p99Ns) && p99Ns >= 0 ? Math.max(0, p99Ns / 1e6 - 10) : undefined
    if (!disposed) histogram.reset()

    const threads = readLinuxThreads()

    return {
      pid: process.pid,
      cpuPercent,
      userCpuPercent,
      systemCpuPercent,
      memory: {
        rss: mem.rss,
        heapUsed: mem.heapUsed,
        heapTotal: mem.heapTotal,
        external: mem.external,
        arrayBuffers: mem.arrayBuffers,
      },
      io,
      ...(eventLoopLagMs !== undefined ? { eventLoopLagMs } : {}),
      ...(threads !== undefined ? { threads } : {}),
      ...(extra?.viteModules !== undefined ? { viteModules: extra.viteModules } : {}),
      uptimeMs: Math.round(process.uptime() * 1000),
    }
  }

  function dispose() {
    if (disposed) return
    disposed = true
    histogram.disable()
  }

  return { sample, dispose }
}
