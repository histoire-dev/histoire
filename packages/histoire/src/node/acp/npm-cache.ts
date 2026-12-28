import { createHash, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, readFile, realpath, rename, rm, stat } from 'node:fs/promises'
import crossSpawn from 'cross-spawn'
import path from 'pathe'
import { stopProcessTree } from '../util/stop-process-tree.js'
import { archivePath } from './archive.js'

/** Only immutable registry package versions can bypass the package runner. */
const pinned = /^((?:@[\w-][\w.-]*\/)?[\w-][\w.-]*)@(\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)$/

/** Resolve the same single or package-named executable npm exec would run. */
async function executable(directory: string, name: string, version: string) {
  const modules = path.join(directory, 'node_modules')
  const folder = path.join(modules, name)
  const manifest = JSON.parse(await readFile(path.join(folder, 'package.json'), 'utf8'))
  if (manifest.name !== name || manifest.version !== version) throw new Error('Unexpected agent package version')
  const bins = typeof manifest.bin === 'string' ? { [path.basename(name)]: manifest.bin } : manifest.bin ?? {}
  const bin = new Set(Object.values(bins)).size === 1 ? Object.keys(bins)[0] : path.basename(name)
  if (!bin || !/^[\w-][\w.-]*$/.test(bin) || !Object.hasOwn(bins, bin)) throw new Error('Missing agent executable')
  const command = path.join(modules, '.bin', process.platform === 'win32' ? `${bin}.cmd` : bin)
  const actual = await realpath(command)
  archivePath(directory, path.relative(directory, actual))
  if (!(await stat(actual)).isFile()) throw new Error('Invalid agent executable')
  return command
}

/** Install outside the project. Cancellation also stops any npm children. */
async function install(directory: string, spec: string, signal: AbortSignal) {
  await mkdir(directory, { recursive: true })
  signal.throwIfAborted()
  const child = crossSpawn('npm', ['install', '--prefix', directory, '--no-save', '--no-audit', '--no-fund', '--', spec], {
    cwd: directory,
    stdio: 'ignore',
    detached: process.platform !== 'win32',
    windowsHide: true,
  })
  /** Stop the installer on generation retirement. */
  const abort = () => {
    void stopProcessTree(child).catch(() => {})
  }
  signal.addEventListener('abort', abort, { once: true })
  try {
    const [code] = await once(child, 'close')
    signal.throwIfAborted()
    if (code !== 0) throw new Error(`Could not install ${spec} (npm exit ${code})`)
  }
  finally {
    signal.removeEventListener('abort', abort)
  }
}

/** Share one installation between discovery and prompts, including after server restarts. */
export function createAgentNpmCache(cacheDir: string) {
  const pending = new Map<string, Promise<string>>()
  return async (spec: string, signal: AbortSignal, installing?: () => void) => {
    const match = pinned.exec(spec)
    if (!match) return
    const [, name, version] = match
    const key = createHash('sha256').update(JSON.stringify([spec, process.platform, process.arch, process.versions.modules])).digest('hex')
    const directory = path.join(cacheDir, 'acp-npm', key)
    /** Publish only after npm exits successfully and its executable resolves. */
    async function prepare() {
      signal.throwIfAborted()
      if (await stat(directory).catch(() => undefined)) return executable(directory, name, version)
      installing?.()
      const temporary = `${directory}-${randomUUID()}`
      try {
        await install(temporary, spec, signal)
        await executable(temporary, name, version)
        signal.throwIfAborted()
        try {
          await rename(temporary, directory)
        }
        catch (error) {
          if (!['EEXIST', 'ENOTEMPTY'].includes((error as NodeJS.ErrnoException).code)) throw error
        }
        return await executable(directory, name, version)
      }
      finally { await rm(temporary, { recursive: true, force: true }) }
    }
    const operation = pending.get(key) ?? prepare().finally(() => pending.delete(key))
    pending.set(key, operation)
    return operation
  }
}
