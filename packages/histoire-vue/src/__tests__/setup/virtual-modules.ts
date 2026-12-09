import { vi } from 'vitest'

/**
 * Default module mocks shared by every spec. A spec needing different data declares its own
 * `vi.mock` for the same id, which takes precedence over these defaults.
 */

/** Minimal app config: no presets, empty theme. */
vi.mock('virtual:$histoire-config', () => ({ config: { responsivePresets: [], backgroundPresets: [], theme: {} }, logos: {} }))
/** No stories discovered. */
vi.mock('virtual:$histoire-stories', () => ({ files: [], onUpdate: () => () => {} }))
/** No node-registered commands. */
vi.mock('virtual:$histoire-commands', () => ({ registeredCommands: [] }))
