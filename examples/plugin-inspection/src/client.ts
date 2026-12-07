import type { FrameScopedContext } from '@histoire/plugin-kit'
import type { InspectionPick } from './picker.js'
import { defineWorkbenchPlugin, installPluginStyles } from '@histoire/plugin-kit'
import { defineWorkbenchComponent } from '@histoire/plugin-kit/vue'
import { defineComponent, h, shallowRef } from 'vue'
import { canInspect, selectedFrameContext } from './grants.js'
import { INSPECTION_PLUGIN_ID } from './ids.js'
import InspectionPanel from './InspectionPanel.vue'
import { createInspectionPicker } from './picker.js'
import css from './styles.css?inline'

/**
 * Test-only Inspection tab and Pick element tool. Both are built on the public frame inspection
 * API (`FrameScopedContext.inspection`, `CanvasService.frameContext`); nothing here reaches
 * into workbench internals or a raw session.
 */
export default defineWorkbenchPlugin({
  id: INSPECTION_PLUGIN_ID,
  apiVersion: 1,
  setup(api) {
    installPluginStyles(document, INSPECTION_PLUGIN_ID, css, api.signal)
    const picked = shallowRef<InspectionPick>()
    const picker = createInspectionPicker({ signal: api.signal, publish: pick => picked.value = pick })
    /** Frames whose runtime publications re-evaluate availability, released with the plugin. */
    const watched = new Map<string, () => void>()
    api.signal.addEventListener('abort', () => {
      picker.cancel()
      for (const stop of watched.values()) stop()
      watched.clear()
    }, { once: true })
    // Source grants change with the canonical session's catalog and source publications.
    const stopContext = api.context.subscribe(() => api.invalidate())
    const stopCatalog = api.context.catalog.subscribe?.(() => api.invalidate())
    api.signal.addEventListener('abort', () => {
      stopContext()
      stopCatalog?.()
    }, { once: true })

    /**
     * Re-evaluate contributions when `context`'s frame publishes (its grants follow its runtime).
     * @param context Frame scope whose runtime to follow.
     */
    function follow(context: FrameScopedContext): void {
      const key = `${context.frame.key}\n${context.frame.target.variantId}`
      if (watched.has(key) || api.signal.aborted) return
      const stop = context.runtime.subscribe(() => api.invalidate())
      watched.set(key, stop)
      context.inspection?.signal.addEventListener('abort', () => {
        watched.get(key)?.()
        watched.delete(key)
        api.invalidate()
      }, { once: true })
    }

    api.inspector.addTab({
      id: 'state',
      label: 'Inspection',
      icon: 'search',
      available(context) {
        follow(context)
        return canInspect(context.inspection)
      },
      component: defineWorkbenchComponent(defineComponent({
        name: 'InspectionTab',
        props: {
          /** Current frame scope. */
          context: { type: Object, required: true },
        },
        setup: props => () => h(InspectionPanel, { context: props.context as FrameScopedContext, picked: () => picked.value }),
      })),
    })
    api.canvas.addTool({
      id: 'pick',
      label: 'Pick element',
      icon: 'target',
      cursor: 'crosshair',
      available(context) {
        const frame = typeof context.canvas.viewportToFrame === 'function' ? selectedFrameContext(context) : null
        if (!frame) return false
        follow(frame)
        return frame.inspection?.granted('pick') === true
      },
      onPointerUp: (event, context) => void picker.pick(event, context),
      onCancel: picker.cancel,
      onDeactivate: picker.cancel,
    })
  },
})
