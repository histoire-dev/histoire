import type { ProcessStatsDto } from '../terminal/protocol/stats.js'
import { describe, expect, it } from 'vitest'
import { isProcessStats, isRuntimeStats } from '../terminal/protocol/stats.js'
import { buildStatsLines, formatBytes, formatPanelStats, formatPercent, formatRate } from '../terminal/stats/format.js'
import { createProcessStatsSampler, parseProcIo, parseProcThreads } from '../terminal/stats/sampler.js'

const sampleStats: ProcessStatsDto = {
  pid: 4242,
  cpuPercent: 12.5,
  userCpuPercent: 10.0,
  systemCpuPercent: 2.5,
  memory: {
    rss: 512 * 1024 * 1024,
    heapUsed: 128 * 1024 * 1024,
    heapTotal: 256 * 1024 * 1024,
    external: 32 * 1024 * 1024,
    arrayBuffers: 16 * 1024 * 1024,
  },
  io: {
    readBytes: 10 * 1024 * 1024,
    writeBytes: 2 * 1024 * 1024,
    readRateBps: 2048,
    writeRateBps: 512,
    diskReadBytes: 0,
    diskWriteBytes: 4096,
    fsRead: 10,
    fsWrite: 4,
  },
  eventLoopLagMs: 0.4,
  threads: 12,
  viteModules: 250,
  uptimeMs: 15_000,
}

describe('stats protocol & sampler', () => {
  it('validates well-formed RuntimeStatsDto and rejects malformed values', () => {
    expect(isProcessStats(sampleStats)).toBe(true)
    expect(isRuntimeStats({ runtime: sampleStats })).toBe(true)
    expect(isRuntimeStats(null)).toBe(false)
    expect(isRuntimeStats({ runtime: { ...sampleStats, cpuPercent: Number.NaN } })).toBe(false)
    expect(isRuntimeStats({ runtime: { ...sampleStats, memory: null } })).toBe(false)
  })

  it('parses Linux /proc/self/io and /proc/self/status', () => {
    const io = parseProcIo('rchar: 120497219\nwchar: 5253058\nsyscr: 33556\nsyscw: 79374\nread_bytes: 0\nwrite_bytes: 131072\n')
    expect(io).toEqual({
      readBytes: 120497219,
      writeBytes: 5253058,
      diskReadBytes: 0,
      diskWriteBytes: 131072,
    })
    expect(parseProcIo('invalid')).toBeUndefined()
    expect(parseProcThreads('Name:\tnode\nThreads:\t103\n')).toBe(103)
    expect(parseProcThreads('Name:\tnode\n')).toBeUndefined()
  })

  it('samples live process stats and disposes cleanly', () => {
    const sampler = createProcessStatsSampler()
    try {
      const first = sampler.sample({ viteModules: 42 })
      expect(isProcessStats(first)).toBe(true)
      expect(first.pid).toBe(process.pid)
      expect(first.memory.rss).toBeGreaterThan(0)
      expect(first.viteModules).toBe(42)
    }
    finally {
      sampler.dispose()
      sampler.dispose()
    }
  })

  it('formats bytes, rates, panel summary and info lines', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(512 * 1024 * 1024)).toBe('512 MB')
    expect(formatRate(2048)).toBe('2.00 KB/s')
    expect(formatPercent(3.24)).toBe('3.2%')

    const parentOnly = formatPanelStats({ ...sampleStats, pid: 1000, memory: { ...sampleStats.memory, rss: 64 * 1024 * 1024 } })
    expect(parentOnly).toContain('CPU 12.5%')
    expect(parentOnly).toContain('MEM 64.0 MB')

    const combined = formatPanelStats({ ...sampleStats, pid: 1000, cpuPercent: 0.5, memory: { ...sampleStats.memory, rss: 64 * 1024 * 1024 } }, sampleStats)
    expect(combined).toContain('CPU 13.0%')
    expect(combined).toContain('MEM 576 MB (heap 128 MB)')
    expect(combined).toContain('IO R ')
    expect(combined).toContain(' · W ')

    const lines = buildStatsLines({ parent: { ...sampleStats, pid: 1000 }, runtime: sampleStats })
    expect(lines.some(line => line.includes('Runtime (PID 4242, 12T)'))).toBe(true)
    expect(lines.some(line => line.includes('Vite 250 mods'))).toBe(true)
    expect(lines.some(line => line.includes('CLI / Proxy (PID 1000'))).toBe(true)
  })
})
