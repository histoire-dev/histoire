import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { RecycleScroller } from 'vue-virtual-scroller'
import StoriesPanel from '../../../histoire-app/src/app/components/panes/stories/StoriesPanel.vue'
import { createWorkbenchTestsModel } from '../../../histoire-app/src/app/components/panes/tests/model.js'
import { createContextMenu, provideContextMenu } from '../../../histoire-app/src/app/composables/context-menu.js'
import { createStandaloneFolders } from '../../../histoire-app/src/app/standalone/folders.js'
import { createUiSettingsStore, provideUiSettingsStore } from '../../../histoire-app/src/app/stores/settings.js'
import { HistoireEvents } from '../components/events/HistoireEvents.js'
import { HistoireVirtualList } from '../foundation/VirtualList.js'
import { HistoireProvider } from '../provider/HistoireProvider.js'
import { connectedSession, publishUnrelatedSettings } from './fixtures/connected-session.js'
import { virtualViewport } from './fixtures/virtual-viewport.js'

vi.mock('@histoire/vue/internal', async () => (await import('./fixtures/virtual-modules.js')).histoireInternalModule())

vi.mock('virtual:$histoire-config', () => ({ config: { theme: { title: 'Stories' } }, logos: {} }))
afterEach(() => vi.restoreAllMocks())

describe('session publication memoization', () => {
  it('keeps story tree rows and scroller items when unrelated snapshot fields change', async () => {
    virtualViewport()
    const { session } = await connectedSession()
    const folders = createStandaloneFolders(session, window)
    const Owner = defineComponent({
      setup() {
        provideUiSettingsStore(createUiSettingsStore({}))
        provideContextMenu(createContextMenu())
        return () => h(HistoireProvider, { session }, { default: () => h(StoriesPanel, { folders }) })
      },
    })
    const wrapper = mount(Owner, { attachTo: document.body })
    try {
      await nextTick()
      const items = wrapper.getComponent(HistoireVirtualList).props('items')
      const scrollerItems = wrapper.getComponent(RecycleScroller).props('items')
      await publishUnrelatedSettings(session)
      expect(wrapper.getComponent(HistoireVirtualList).props('items')).toBe(items)
      expect(wrapper.getComponent(RecycleScroller).props('items')).toBe(scrollerItems)
      // Real selection changes still project fresh rows.
      await session.selection.select({ storyId: 'a', variantId: 'b:c' })
      await nextTick()
      expect(wrapper.getComponent(HistoireVirtualList).props('items')).not.toBe(items)
    }
    finally {
      wrapper.unmount()
      folders.close()
      await session.dispose()
    }
  })

  it('keeps project test rows when unrelated snapshot fields change', async () => {
    const { fixture, session } = await connectedSession()
    const model = createWorkbenchTestsModel(session)
    try {
      const rows = model.rows.value
      const visible = model.visibleRows.value
      await publishUnrelatedSettings(session)
      expect(model.rows.value).toBe(rows)
      expect(model.visibleRows.value).toBe(visible)
      // Catalog replacement still projects its new rows.
      fixture.descriptor.catalog.diagnostics.push({ code: 'COLLECT_ERROR', message: 'Could not collect', severity: 'error', storyId: 'broken' })
      fixture.emitCatalog()
      await vi.waitFor(() => expect(model.rows.value).not.toBe(rows))
    }
    finally {
      model.close()
      await session.dispose()
    }
  })

  it('keeps displayed events when unrelated snapshot fields change', async () => {
    const { fixture, session } = await connectedSession()
    await session.mount(document.createElement('div'), { surface: 'preview' }).ready
    const wrapper = mount(HistoireProvider, { props: { session }, slots: { default: () => h(HistoireEvents, { inlineDetails: true }) }, attachTo: document.body })
    try {
      fixture.emitEvent(1)
      await nextTick()
      const items = wrapper.getComponent(HistoireVirtualList).props('items')
      expect(items).toHaveLength(1)
      await publishUnrelatedSettings(session)
      expect(wrapper.getComponent(HistoireVirtualList).props('items')).toBe(items)
      fixture.emitEvent(2)
      await nextTick()
      expect(wrapper.getComponent(HistoireVirtualList).props('items')).toHaveLength(2)
    }
    finally {
      wrapper.unmount()
      await session.dispose()
    }
  })
})
