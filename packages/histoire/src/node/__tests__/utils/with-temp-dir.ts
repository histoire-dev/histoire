import { mkdtempSync, rmSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { onTestFinished } from 'vitest'

/**
 * Creates a unique temp directory and removes it when the current test finishes.
 * Must be called from inside a test or hook body.
 * @param prefix Directory name prefix (a random suffix is appended).
 * @returns Absolute path of the created directory.
 */
export async function useTempDir(prefix = 'histoire-test-'): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), prefix))
  onTestFinished(() => rm(dir, { recursive: true, force: true }))
  return dir
}

/**
 * Runs `callback` with a fresh temp directory, removing it afterwards.
 * @param prefix Directory name prefix.
 * @param callback Receives the directory path.
 * @returns The callback result.
 */
export async function withTempDir<T>(prefix: string, callback: (dir: string) => Promise<T> | T): Promise<T> {
  const dir = await mkdtemp(join(tmpdir(), prefix))
  try {
    return await callback(dir)
  }
  finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/**
 * Synchronous variant of {@link useTempDir} for helpers that build fixtures synchronously.
 * @param prefix Directory name prefix.
 * @returns Absolute path of the created directory.
 */
export function useTempDirSync(prefix = 'histoire-test-'): string {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
