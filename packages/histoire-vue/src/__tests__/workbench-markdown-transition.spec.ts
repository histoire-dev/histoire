import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createWorkbenchMarkdownTransition } from '../../../histoire-app/src/app/standalone/markdown-transition.js'
import { deferred, sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { connectedSession } from './fixtures/connected-session.js'

describe('standalone Markdown transition ownership', () => {
  it.each(['target', 'source', 'close'])('retires delayed page switch after %s replacement', async (replacement) => {
    const fixture = sourceFixture()
    const pending = deferred<unknown>()
    const dispatch = fixture.request.getMockImplementation()!
    fixture.request.mockImplementation((command, payload) => command === 'selection.select' && payload.storyId === 'docs' ? pending.promise : dispatch(command, payload))
    const { session } = await connectedSession(fixture)
    const primary = session.mount(document.createElement('div'), { surface: 'preview' })
    await primary.ready
    const markdown = createWorkbenchMarkdownTransition(session)
    const operation = session.selection.select({ storyId: 'docs', variantId: null })
    try {
      expect(markdown.visible.value).toBe(false)
      if (replacement === 'target') {
        await session.selection.select({ storyId: 'a:b', variantId: 'c' })
      }
      else if (replacement === 'source') {
        fixture.descriptor.revision = 'revision-2'
        fixture.descriptor.catalog = { ...fixture.descriptor.catalog, stories: fixture.descriptor.catalog.stories.filter(story => story.id !== 'docs') }
        fixture.emitCatalog()
      }
      else {
        markdown.close()
      }
      pending.resolve(undefined)
      await operation.catch(() => {})
      await flushPromises()
      expect(markdown.visible.value).toBe(false)
    }
    finally {
      markdown.close()
      await primary.unmount()
      await session.dispose()
    }
  })

  it('shows markdown once the delayed page switch completes', async () => {
    const fixture = sourceFixture()
    const pending = deferred<unknown>()
    const dispatch = fixture.request.getMockImplementation()!
    fixture.request.mockImplementation((command, payload) => command === 'selection.select' && payload.storyId === 'docs' ? pending.promise : dispatch(command, payload))
    const { session } = await connectedSession(fixture)
    const primary = session.mount(document.createElement('div'), { surface: 'preview' })
    await primary.ready
    const markdown = createWorkbenchMarkdownTransition(session)
    const operation = session.selection.select({ storyId: 'docs', variantId: null })
    try {
      expect(markdown.visible.value).toBe(false)
      pending.resolve(await dispatch('selection.select', { storyId: 'docs', variantId: null }))
      await operation
      await vi.waitFor(() => expect(markdown.visible.value).toBe(true))
    }
    finally {
      markdown.close()
      await primary.unmount()
      await session.dispose()
    }
  })
})
