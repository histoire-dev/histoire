import type { HistoireControlsOverlayMessage, HistoireControlsOverlayResult } from '@histoire/protocol'
import type { EmbedSurfaceContext } from '../surfaces.js'
import { HistoireProvider } from '@histoire/vue'
import { GenericControls, HistoireControlsOverlayHost, StatePresets } from '@histoire/vue/internal'
import { createApp, h, nextTick, shallowRef } from 'vue'
import { createEmbedControlsReplica } from './controls-replica.js'
/** Iframe controls surface reuses native editors around same-origin custom replica. */
export async function createEmbedControlsView(context: EmbedSurfaceContext) {
  const hasControls = shallowRef(false)
  const height = shallowRef(32)
  const custom = shallowRef<HTMLElement | null>(null)
  /** Select or tooltip drawn by this document; only set when no native provider hosts overlays. */
  const overlay = shallowRef<HistoireControlsOverlayMessage | null>(null)
  let replica: ReturnType<typeof createEmbedControlsReplica> | undefined
  /** The overlay answered by the user: close it locally and tell the sandbox which choice was made. */
  function overlayResult(id: string, value: HistoireControlsOverlayResult): void {
    if (overlay.value?.id !== id) {
      return
    }
    overlay.value = null
    replica?.resolveOverlay({ id, ...value })
  }
  context.container.style.cssText = 'margin:0;min-width:0;'
  const root = context.container.ownerDocument.createElement('div')
  context.container.append(root)
  /** Replica-only mounts inherit owning panel tokens/density without resetting another provider. */
  function content() {
    // Same layout contract as the native HistoireControls: the shared stylesheet insets the presets row like the
    // control wrappers, so presets, labels and fields line up on one left edge.
    return h('section', { 'class': 'histoire-controls', 'aria-label': 'Controls', 'style': { minWidth: '0', width: '100%', boxSizing: 'border-box' } }, [
      context.controlsCustomOnly ? null : [context.controlsPresets === false ? null : h('div', { class: 'histoire-controls-presets' }, [h(StatePresets)]), h(GenericControls, { showState: !hasControls.value })],
      h('div', { ref: custom, style: { minWidth: '0', height: hasControls.value ? `${height.value}px` : '32px' } }),
      overlay.value ? h(HistoireControlsOverlayHost, { key: overlay.value.id, request: overlay.value, onResult: overlayResult }) : null,
    ])
  }
  const app = createApp({ render: () => context.controlsCustomOnly ? content() : h(HistoireProvider, { session: context.session }, { default: content }) })
  let active = true
  /** Register ownership before awaiting Vue render or acquiring story replica. */
  function close(): void {
    if (!active) {
      return
    }
    active = false
    context.signal.removeEventListener('abort', close)
    try {
      replica?.close()
    }
    finally {
      try {
        app.unmount()
      }
      finally {
        root.remove()
      }
    }
  }
  context.signal.addEventListener('abort', close, { once: true })
  try {
    context.signal.throwIfAborted()
    app.mount(root)
    await nextTick()
    context.signal.throwIfAborted()
    replica = createEmbedControlsReplica({ ...context, container: custom.value! }, (available, size) => {
      hasControls.value = available
      height.value = size
    }, context.controlsCustomOnly
      ? undefined
      // Without a native provider around this surface nobody else can draw the dropdowns of custom controls.
      : (event, payload) => {
          if (event === 'overlay.close') {
            overlay.value = overlay.value?.id === payload.id ? null : overlay.value
            return
          }
          const target = context.session.getSnapshot().selection
          overlay.value = { ...payload, type: '__histoire:controls-overlay', storyId: target!.storyId, variantId: target!.variantId! } as HistoireControlsOverlayMessage
        })
    return { ready: replica.ready, publication: replica.publication, close }
  }
  catch (error) {
    close()
    throw error
  }
}
