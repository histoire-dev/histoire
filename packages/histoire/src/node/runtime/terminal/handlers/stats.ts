import type { RuntimeStatsDto } from '@histoire/cli/protocol/stats'
import type { ProcessStatsSampler } from '@histoire/cli/stats-sampler'
import type { TerminalCommandHandler } from '../registry.js'
import { createProcessStatsSampler } from '@histoire/cli/stats-sampler'

let sampler: ProcessStatsSampler | undefined

function getSampler(signal: AbortSignal): ProcessStatsSampler {
  if (!sampler) {
    sampler = createProcessStatsSampler()
    signal.addEventListener('abort', () => {
      sampler?.dispose()
      sampler = undefined
    }, { once: true })
  }
  return sampler
}

/**
 * Handlers of the `stats.*` namespace. `stats.get` samples CPU, memory, I/O and Vite
 * module graph metrics of the runtime child process. The sampler is created lazily on
 * the first request so sessions without `--stats` incur zero overhead.
 */
export const statsHandlers: readonly TerminalCommandHandler[] = [
  {
    operation: 'stats.get',
    async handle(_args, context) {
      const viteModules = context.handle.server.moduleGraph.idToModuleMap.size
      const result: RuntimeStatsDto = {
        runtime: getSampler(context.signal).sample({ viteModules }),
      }
      return result
    },
  },
]
