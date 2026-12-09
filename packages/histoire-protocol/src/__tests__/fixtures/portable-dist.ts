import { readdir, readFile } from 'node:fs/promises'
import { expect } from 'vitest'

/**
 * Walks a built package directory and asserts every emitted JS/declaration file only imports
 * relative paths or one of the `allowed` bare specifiers; returns the declaration file count and sources.
 */
export async function assertPortableDist(dist: string, allowed: string[] = []): Promise<{ declarations: number, sources: string[] }> {
  const queue = [dist]
  const sources: string[] = []
  let declarations = 0
  while (queue.length) {
    const path = queue.pop()!
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const file = `${path}/${entry.name}`
      if (entry.isDirectory()) {
        queue.push(file)
        continue
      }
      if (!/\.(?:js|d\.ts)$/.test(entry.name)) continue
      const source = await readFile(file, 'utf8')
      sources.push(source)
      if (entry.name.endsWith('.d.ts')) declarations++
      for (const match of source.matchAll(/(?:from\s*|import\s*\()(['"])([^'"]+)\1/g)) {
        expect(match[2].startsWith('.') || allowed.includes(match[2]), `${file} imports ${match[2]}`).toBe(true)
      }
    }
  }
  return { declarations, sources }
}
