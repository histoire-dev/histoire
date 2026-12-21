<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface RuntimeStatsSnapshot {
  cpuPercent: number
  memory: {
    rss: number
    heapUsed: number
    heapTotal: number
  }
  io: {
    readRateBps?: number
    writeRateBps?: number
    fsRead: number
    fsWrite: number
  }
  eventLoopLagMs?: number
  threads?: number
  viteModules?: number
}

interface StatsResponse {
  enabled?: boolean
  runtime?: RuntimeStatsSnapshot
}

const POLL_INTERVAL_MS = 1500
const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const

const enabled = ref(false)
const stats = ref<RuntimeStatsSnapshot>()
let timer: ReturnType<typeof setInterval> | undefined
let inFlight = false
let unmounted = false

function formatBytes(bytes: number): string {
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

function formatPercent(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0.0%'
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)}%`
}

function statsUrl(): string {
  const base = import.meta.env.BASE_URL ?? '/'
  return `${base.endsWith('/') ? base : `${base}/`}__histoire/stats/current`
}

async function poll(): Promise<void> {
  if (inFlight || unmounted || (typeof document !== 'undefined' && document.hidden)) return
  inFlight = true
  try {
    const response = await fetch(statsUrl(), { cache: 'no-store' })
    if (!response.ok) return
    const data = await response.json() as StatsResponse
    if (unmounted) return
    if (!data.enabled) {
      enabled.value = false
      stopPolling()
      return
    }
    enabled.value = true
    if (data.runtime) stats.value = data.runtime
  }
  catch {
    // Ignore transient network errors during dev server restarts.
  }
  finally {
    inFlight = false
  }
}

function stopPolling(): void {
  if (timer !== undefined) {
    clearInterval(timer)
    timer = undefined
  }
}

function onVisibilityChange(): void {
  if (!document.hidden && enabled.value) void poll()
}

onMounted(async () => {
  await poll()
  if (enabled.value && !unmounted) {
    timer = setInterval(() => void poll(), POLL_INTERVAL_MS)
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
})

onBeforeUnmount(() => {
  unmounted = true
  stopPolling()
  if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <aside
    v-if="enabled && stats"
    class="htw:shrink-0 htw:px-3 htw:py-1.5 htw:border-t htw:border-border htw:bg-surface htw:font-mono htw:text-[10.5px] htw:leading-snug htw:text-text-muted htw:select-none htw:flex htw:flex-col htw:gap-0.5"
    aria-label="Development server performance stats"
  >
    <div class="htw:flex htw:items-center htw:justify-between htw:gap-2 htw:truncate">
      <span>CPU {{ formatPercent(stats.cpuPercent) }}</span>
      <span>MEM {{ formatBytes(stats.memory.rss) }} ({{ formatBytes(stats.memory.heapUsed) }})</span>
    </div>
    <div class="htw:flex htw:items-center htw:justify-between htw:gap-2 htw:truncate htw:opacity-80">
      <span v-if="stats.io.readRateBps !== undefined && stats.io.writeRateBps !== undefined">
        R {{ formatBytes(stats.io.readRateBps) }}/s · W {{ formatBytes(stats.io.writeRateBps) }}/s
      </span>
      <span v-else>R {{ stats.io.fsRead }} · W {{ stats.io.fsWrite }} ops</span>
      <span>
        <template v-if="stats.eventLoopLagMs !== undefined">{{ stats.eventLoopLagMs.toFixed(1) }}ms</template><template v-if="stats.eventLoopLagMs !== undefined && stats.viteModules !== undefined"> · </template><template v-if="stats.viteModules !== undefined">{{ stats.viteModules }}m</template>
      </span>
    </div>
  </aside>
</template>
