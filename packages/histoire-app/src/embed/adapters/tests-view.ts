import type { EmbedSurfaceContext } from '../surfaces.js'
import { HistoireProvider } from '@histoire/vue'
import { HistoireTests } from '@histoire/vue/internal'
import { createApp, h } from 'vue'

/** The mounted panel owns its controller and only starts work on user action. */
export function createEmbedTestsView(context: EmbedSurfaceContext) {
  const app = createApp({
    render: () => h(HistoireProvider, { session: context.session }, { default: () => h(HistoireTests) }),
  })
  try {
    app.mount(context.container)
  }
  catch (error) {
    app.unmount()
    throw error
  }
  return {
    ready: Promise.resolve(),
    /** Unmount releases the panel controller and pending run. */
    close: () => app.unmount(),
  }
}
