import type { UiAgentConfigOptions } from '@histoire/shared'
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'pathe'
import { z } from 'zod'

const selector = z.object({
  configId: z.string(),
  currentValue: z.string(),
  options: z.array(z.object({ value: z.string(), label: z.string(), group: z.string().optional() })),
}).optional()
const choices = z.object({
  agentId: z.string(),
  model: selector,
  effort: selector,
  mode: selector,
  commands: z.array(z.object({ name: z.string(), description: z.string(), hint: z.string().optional() })).optional(),
  warning: z.string().optional(),
})

/** Persist only projected choices. Private environment values never enter the file. */
export function discoveryCache(cacheDir: string, identity: unknown) {
  const key = createHash('sha256').update(JSON.stringify(identity)).digest('hex')
  const directory = path.join(cacheDir, 'acp-choices')
  const file = path.join(directory, `${key}.json`)
  return {
    /** Treat a damaged or outdated projection as a cache miss. */
    async read() {
      try {
        return choices.parse(JSON.parse(await readFile(file, 'utf8')))
      }
      catch { return undefined }
    },
    /** Cache failures cannot prevent using a live discovery result. */
    async write(value: UiAgentConfigOptions) {
      const temporary = `${file}.${randomUUID()}`
      try {
        await mkdir(directory, { recursive: true })
        await writeFile(temporary, JSON.stringify(value), { mode: 0o600, flag: 'wx' })
        await rename(temporary, file)
      }
      catch { await rm(temporary, { force: true }).catch(() => {}) }
    },
  }
}
