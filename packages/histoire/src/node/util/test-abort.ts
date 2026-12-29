import { ExecutionError } from '../runtime/execution-types.js'

const abortWaiters = new WeakMap<AbortSignal, {
  readonly waiters: Set<() => void>
  readonly onAbort: () => void
}>()

function subscribeAbort(signal: AbortSignal, waiter: () => void): () => void {
  let entry = abortWaiters.get(signal)
  if (!entry) {
    const waiters = new Set<() => void>()
    const onAbort = () => {
      abortWaiters.delete(signal)
      for (const notify of waiters) notify()
      waiters.clear()
    }
    entry = { waiters, onAbort }
    abortWaiters.set(signal, entry)
    signal.addEventListener('abort', onAbort, { once: true })
  }
  entry.waiters.add(waiter)
  return () => {
    entry.waiters.delete(waiter)
    if (entry.waiters.size === 0 && abortWaiters.get(signal) === entry) {
      abortWaiters.delete(signal)
      signal.removeEventListener('abort', entry.onAbort)
    }
  }
}

/** Fail at an owned setup/read boundary before acquiring or publishing work. */
export function throwIfTestAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ExecutionError('CANCELLED', 'Histoire test run cancelled')
}

/** Interrupt active work; caller must still confirm cleanup before releasing its lane. */
export async function withTestAbort<T>(work: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  throwIfTestAborted(signal)
  if (!signal) return work()
  let unsubscribe!: () => void
  const aborted = new Promise<never>((_, reject) => {
    unsubscribe = subscribeAbort(signal, () => {
      reject(new ExecutionError('CANCELLED', 'Histoire test run cancelled'))
    })
  })
  try {
    return await Promise.race([Promise.resolve().then(work), aborted])
  }
  finally {
    unsubscribe()
  }
}
