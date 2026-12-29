import type { TerminalBridge } from '../bridge.js'
import type { GenerationClient } from '../info/generation-client.js'
import type { ProgressState } from '../progress/state.js'
import type { RuntimeStatsDto } from '../protocol/stats.js'
import { createGenerationClient } from '../info/generation-client.js'
import { isRuntimeStats } from '../protocol/stats.js'

/**
 * Typed `stats.get` wrapper. Generation-scoped so replies from a retired runtime
 * generation are automatically discarded.
 * @param bridge Command bridge.
 * @param progress Progress mirror.
 * @param changed Called when a reply or failure was recorded (repaint).
 */
export function createStatsClient(bridge: TerminalBridge, progress: ProgressState, changed: () => void): GenerationClient<RuntimeStatsDto> {
  return createGenerationClient<RuntimeStatsDto>({
    read: () => bridge.send('stats.get', {}),
    validate: isRuntimeStats,
    progress,
    changed,
    unusable: 'Runtime sent unusable stats',
    unavailable: 'Runtime stats unavailable',
  })
}
