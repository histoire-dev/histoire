import { vi } from 'vitest'

/**
 * Controlled boundaries every browser-setup spec mocks around the otherwise
 * real owner. Kept free of other imports so it can be loaded inside
 * `vi.hoisted` before the per-file `vi.mock` calls take effect.
 */
export function createBrowserSetupMocks() {
  return { resolveDriver: vi.fn(), discoverCandidates: vi.fn() }
}
