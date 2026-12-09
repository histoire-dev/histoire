import { vi } from 'vitest'

/** Shared spy standing in for `createCanvasReplicaSession`. */
export const replica = { create: vi.fn() }

/**
 * Module factory for `vi.mock('.../canvas/frame-replica.js', () => frameReplicaModule())`;
 * kept opt-in because other specs exercise the real replica session.
 */
export function frameReplicaModule() {
  return { createCanvasReplicaSession: (...args: unknown[]) => replica.create(...args) }
}
