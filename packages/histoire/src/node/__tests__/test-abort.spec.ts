import { describe, expect, it, vi } from 'vitest'
import { ExecutionError } from '../runtime/execution-types.js'
import { throwIfTestAborted, withTestAbort } from '../util/test-abort.js'

describe('withTestAbort', () => {
  it('rejects immediately when signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()
    expect(() => throwIfTestAborted(controller.signal)).toThrow(ExecutionError)
    const work = vi.fn(async () => 'ok')
    await expect(withTestAbort(work, controller.signal)).rejects.toMatchObject({ code: 'CANCELLED' })
    expect(work).not.toHaveBeenCalled()
  })

  it('cancels all concurrent wrappers with a single native abort listener', async () => {
    const controller = new AbortController()
    const addSpy = vi.spyOn(controller.signal, 'addEventListener')
    const pending = Array.from({ length: 2000 }, () =>
      withTestAbort(() => new Promise<never>(() => {}), controller.signal).then(
        () => 'resolved',
        error => (error instanceof ExecutionError ? error.code : 'other'),
      ))
    expect(addSpy).toHaveBeenCalledTimes(1)
    controller.abort()
    const results = await Promise.all(pending)
    expect(new Set(results)).toEqual(new Set(['CANCELLED']))
  })

  it('cleans up waiters and detaches the native abort listener after settlement', async () => {
    const controller = new AbortController()
    const addSpy = vi.spyOn(controller.signal, 'addEventListener')
    const removeSpy = vi.spyOn(controller.signal, 'removeEventListener')

    const wave1 = await Promise.all(
      Array.from({ length: 500 }, (_, i) => withTestAbort(async () => i, controller.signal)),
    )
    expect(wave1).toHaveLength(500)
    expect(addSpy).toHaveBeenCalledTimes(1)
    expect(removeSpy).toHaveBeenCalledTimes(1)

    // Reusing the same signal after cleanup must still attach and cancel cleanly.
    const pending = withTestAbort(() => new Promise<never>(() => {}), controller.signal)
    expect(addSpy).toHaveBeenCalledTimes(2)
    controller.abort()
    await expect(pending).rejects.toMatchObject({ code: 'CANCELLED' })
  })
})
