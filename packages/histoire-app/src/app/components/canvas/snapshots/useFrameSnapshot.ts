import type { Ref } from 'vue'
import type { CanvasStore } from '../../../stores/canvas.js'
import type { CanvasFrameLayout } from '../frame-layout.js'
import { useHistoireSnapshot } from '@histoire/vue'
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'
import { isColorSchemeDark } from '../../../../embed/color-scheme.js'
import { whenCanvasStartupIdle } from '../canvas-startup-activity.js'
import { canvasContentKey } from '../content-sizes.js'
import { captureFrameSnapshot } from './capture.js'
import { renderFrameSnapshot } from './document.js'
import { createFrameSnapshotStore } from './store.js'

/** Delay after a cell is ready (and the canvas idle): lets data-driven content settle. */
const CAPTURE_DELAY_MS = 1000

let store: ReturnType<typeof createFrameSnapshotStore> | undefined
/** One store per workbench document; absent where IndexedDB isn't. */
function getStore() {
  if (typeof indexedDB === 'undefined') return undefined
  return store ??= createFrameSnapshotStore()
}

/**
 * Shows a cell's last rendering while its live frame loads, and records a new
 * one once the frame is ready. Matrix cells (props overrides) are left out.
 */
export function useFrameSnapshot(options: {
  /** Nearest workbench: content sizes and auto-fit mode. */
  canvas: CanvasStore
  /** Visible variant, including frames awaiting live admission. */
  target: () => CanvasFrameLayout
  /** Single uses native viewport dimensions. */
  single: Ref<boolean>
  /** Configured standalone source base, resolving the snapshot's relative URLs. */
  previewBase: () => string
  /** Replica container holding the same-origin sandbox iframe. */
  container: () => HTMLElement | undefined
  /** Runtime restoration completed for current actor. */
  ready: Ref<boolean>
}) {
  const snapshot = useHistoireSnapshot()
  const contentKey = computed(() => canvasContentKey(snapshot.value, options.target()))
  const size = computed(() => options.canvas.autoFitContent ? options.canvas.contentSizes.get(options.target().id, contentKey.value) : undefined)
  /** `srcdoc` of the stored snapshot, until the live frame is ready. */
  const document = shallowRef<string>()
  const key = computed(() => {
    const value = snapshot.value
    const target = options.target()
    if (!value.source || typeof window === 'undefined') return ''
    return JSON.stringify([value.source.sourceId, target.storyId, target.variantId, isColorSchemeDark(value.settings.colorScheme, window)])
  })
  let cancelCapture = () => {}

  watch([key, options.ready, options.single], async ([current, ready, isSingle], _, onCleanup) => {
    if (!current || isSingle) {
      document.value = undefined
      return
    }
    if (ready) {
      if (!document.value) return
      let retired = false
      const frameWindow = options.container()?.querySelector('iframe')?.contentWindow ?? window
      let raf1 = 0
      let raf2 = 0
      onCleanup(() => {
        retired = true
        frameWindow.cancelAnimationFrame(raf1)
        frameWindow.cancelAnimationFrame(raf2)
      })
      raf1 = frameWindow.requestAnimationFrame(() => {
        if (retired) return
        raf2 = frameWindow.requestAnimationFrame(() => {
          if (!retired && options.ready.value && key.value === current) {
            document.value = undefined
          }
        })
      })
      return
    }
    document.value = undefined
    // A fast pan can retire the frame before IndexedDB answers.
    let retired = false
    onCleanup(() => {
      retired = true
    })
    const stored = await getStore()?.get(current).catch(() => undefined)
    if (retired || !stored || key.value !== current || options.ready.value || options.single.value) return
    document.value = renderFrameSnapshot(stored, stored.css, new URL('__sandbox.html', options.previewBase()).href)
    // The stored size gives the cell its final height before the frame measures it.
    const target = options.target()
    const width = snapshot.value.settings.responsiveWidth
    if (stored.size && stored.width === width && !options.single.value && options.canvas.autoFitContent && !size.value && contentKey.value) {
      options.canvas.contentSizes.set(target.id, contentKey.value, stored.size)
    }
  }, { immediate: true })

  /** Records the cell as currently rendered. */
  function capture(current: string): void {
    const frameDocument = options.container()?.querySelector('iframe')?.contentDocument
    if (!options.ready.value || key.value !== current || !frameDocument?.body) return
    try {
      const measured = size.value
      void getStore()?.put(current, captureFrameSnapshot(frameDocument), measured ? { size: measured, width: snapshot.value.settings.responsiveWidth } : {}).catch(() => {})
    }
    catch {
      // Unreadable document (cross-origin embed): no snapshot.
    }
  }

  watch(options.ready, (ready) => {
    cancelCapture()
    if (!ready) return
    const current = key.value
    if (!current) return
    // Capturing serializes the cell: wait until frames stopped loading.
    let timer: ReturnType<typeof setTimeout> | undefined
    const cancelIdle = whenCanvasStartupIdle(() => {
      timer = setTimeout(() => capture(current), CAPTURE_DELAY_MS)
    })
    cancelCapture = () => {
      cancelIdle()
      clearTimeout(timer)
    }
  }, { immediate: true })
  onBeforeUnmount(() => cancelCapture())

  return document
}
