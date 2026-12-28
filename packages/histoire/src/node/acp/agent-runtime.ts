import type { UiAgentSettings } from '@histoire/shared'
import type { AgentClientHandlers } from './client.js'
import { launchAgentProcess } from './agent-process.js'
import { connectAgentClient } from './client.js'

/** Owned subprocess + SDK lifetime, available before initialize resolves. */
export function createAgentRuntime(preset: UiAgentSettings['presets'][number], options: AgentClientHandlers & {
  /** Launch root. */
  root: string
  /** Private user-level environment. */
  environment: Record<string, string>
  /** Public text redactor. */
  sanitize: (text: string) => string
  /** Safe stderr observer. */
  log: (lines: string[]) => void
  /** Process failure observer. */
  failed: (error: string, missing: boolean) => void
}) {
  const process = launchAgentProcess(preset, options.root, options.environment)
  let stopped = false
  let error: string | undefined
  const lines: string[] = []
  let stderr = ''
  /** Stores only bounded redacted lines; no raw transport frame is logged. */
  function flushStderr(final = false): void {
    const split = stderr.split(/\r?\n/)
    stderr = final ? '' : split.pop()
    for (const line of split) {
      if (line) lines.push(options.sanitize(line))
    }
    lines.splice(0, Math.max(0, lines.length - 30))
    options.log([...lines])
  }
  process.child.stderr.on('data', (chunk) => {
    stderr = `${stderr}${chunk.toString()}`.slice(-32_000)
    flushStderr()
  })
  process.child.once('error', (cause: NodeJS.ErrnoException) => {
    error = cause.code === 'ENOENT' ? `Agent command "${preset.command}" is not installed` : `Agent process failed (${cause.code ?? 'unknown'})`
    if (!stopped) options.failed(options.sanitize(error), cause.code === 'ENOENT')
  })
  process.child.once('close', (code, signal) => {
    flushStderr(true)
    if (!stopped && !error) {
      error = options.sanitize(`Agent exited (${signal ?? code ?? 'unknown'})${lines.length ? `: ${lines.slice(-3).join('\n')}` : ''}`)
      options.failed(error, false)
    }
  })
  const sdk = connectAgentClient(process, options)
  const ready = sdk.initialize()
  void ready.catch(() => {})
  return {
    ...sdk,
    ready,
    /** Last controlled/redacted process failure, replacing generic stream errors. */
    failure: () => error,
    /** Waits briefly for stderr/exit before projecting a generic transport close. */
    async failureMessage(): Promise<string | undefined> {
      if (sdk.connection.signal.aborted && !stopped) await waitForExit(process.exited)
      return error
    },
    /** Stops SDK transport before killing the owned agent process. */
    async stop(): Promise<void> {
      stopped = true
      sdk.connection.close(new Error('Agent runtime closed'))
      await process.stop()
    },
  }
}

/** Bound the wait for final diagnostics after transport closure. */
async function waitForExit(exited: Promise<void>): Promise<void> {
  let timer: ReturnType<typeof setTimeout>
  try {
    await Promise.race([exited, new Promise<void>((resolve) => {
      timer = setTimeout(resolve, 250)
      timer.unref()
    })])
  }
  finally { clearTimeout(timer) }
}
