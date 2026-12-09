import { expect } from 'vitest'

/**
 * Polls accumulated process output until it matches `pattern`.
 * Fails early with the output so far when `hasExited` reports the process died.
 * @param read Returns the output captured so far.
 * @param pattern Expected output.
 * @param options Wait settings.
 * @param options.timeout Max wait in ms (default 60s).
 * @param options.hasExited Optional probe reporting the process died.
 */
export async function waitForOutput(read: () => string, pattern: RegExp, options: { timeout?: number, hasExited?: () => boolean } = {}): Promise<void> {
  await expect.poll(() => {
    const output = read()
    if (!pattern.test(output) && options.hasExited?.()) throw new Error(`Process exited before ${pattern}:\n${output.slice(0, 2000)}`)
    return pattern.test(output)
  }, { timeout: options.timeout ?? 60_000, interval: 50, message: `Missing ${pattern}` }).toBe(true)
}
