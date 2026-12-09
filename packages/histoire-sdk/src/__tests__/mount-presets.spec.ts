import type { HistoireMountContext } from '../adapters/types.js'
import { describe, expect, it } from 'vitest'
import { createHistoireSessionWithAdapters } from '../session/controller.js'
import { sourceFixture } from './fixtures/session.js'

describe('controls presets mount option', () => {
  it('forwards presets visibility of a controls surface to the adapter', async () => {
    const fixture = sourceFixture()
    const original = fixture.adapters.mount!
    const contexts: HistoireMountContext[] = []
    fixture.adapters.mount = (context) => {
      contexts.push(context)
      return original(context)
    }
    const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, fixture.adapters)
    await session.connect()
    await session.selection.select({ storyId: 'a:b', variantId: 'c' })
    await session.mount({} as HTMLElement, { surface: 'preview' }).ready
    const controls = session.mount({} as HTMLElement, { surface: 'controls', presets: false })
    await controls.ready
    expect(contexts.at(-1)?.presets).toBe(false)
    await controls.unmount()
    await session.dispose()
  })

  it('rejects the option on other surfaces', async () => {
    const fixture = sourceFixture()
    const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, fixture.adapters)
    await session.connect()
    expect(() => session.mount({} as HTMLElement, { surface: 'tree', presets: false } as never)).toThrow('Presets visibility requires a boolean on a controls surface')
    await session.dispose()
  })
})
