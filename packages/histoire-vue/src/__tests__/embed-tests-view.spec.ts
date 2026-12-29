import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createEmbedTestsView } from '../../../histoire-app/src/embed/adapters/tests-view.js'
import { connectedSession } from './fixtures/connected-session.js'

describe('embedded tests view', () => {
  it('keeps ready canvas idle until an explicit run', async () => {
    const { fixture, session } = await connectedSession()
    const collect = vi.spyOn(session.tests, 'collect').mockResolvedValue({ definitions: [] })
    const run = vi.spyOn(session.tests, 'run')
    const container = document.createElement('div')
    const view = createEmbedTestsView({ container, session, signal: new AbortController().signal } as any)
    const canvas = session.mount(document.createElement('div'), { surface: 'preview' })
    try {
      await canvas.ready
      await flushPromises()
      expect(container.textContent).toContain('Not run')
      expect(collect).not.toHaveBeenCalled()
      expect(run).not.toHaveBeenCalled()
      view.close()
      for (const listener of fixture.frameListeners) listener({ type: 'runtime', ...fixture.owner(), runtime: { ...fixture.runtime(), status: 'mounting' } })
      fixture.ready()
      await flushPromises()
      expect(collect).not.toHaveBeenCalled()
    }
    finally {
      view.close()
      await canvas.unmount()
      await session.dispose()
    }
  })
})
