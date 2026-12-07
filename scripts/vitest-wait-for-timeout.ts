import { vi } from 'vitest'

/**
 * `vi.waitFor` defaults to a 1000ms budget, which real async UI/IO work exceeds when many
 * workspace packages run their suites in parallel. Raise the default (callers passing an
 * explicit timeout keep full control) so assertions stay strict but the waiting window
 * tolerates a loaded machine. Passing assertions still return immediately.
 */
const DEFAULT_WAIT_FOR_TIMEOUT = 8_000
const originalWaitFor = vi.waitFor.bind(vi)

vi.waitFor = ((callback, options) => {
  if (typeof options === 'number') return originalWaitFor(callback, options)
  return originalWaitFor(callback, { timeout: DEFAULT_WAIT_FOR_TIMEOUT, ...options })
}) as typeof vi.waitFor
