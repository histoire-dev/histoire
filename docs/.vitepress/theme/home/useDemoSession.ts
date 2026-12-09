import type { HistoireSession } from '@histoire/sdk'
import { withBase } from 'vitepress'
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

/** Connection state: consumers fall back to a plain link when the book cannot be reached. */
export type DemoStatus = 'loading' | 'ready' | 'failed'

/**
 * Connects an SDK session to the embedded demo book on the client, selects `target`
 * and keeps the book's color scheme in sync with the docs. Disposed on unmount.
 */
export function useDemoSession(target: { storyId: string, variantId: string }) {
  /** Connected session, or null until ready or when the book is unreachable. */
  const session = shallowRef<HistoireSession | null>(null)
  /** Connection state, `failed` when anything in the setup throws. */
  const status = ref<DemoStatus>('loading')
  /** Watches the docs color scheme class. */
  let observer: MutationObserver | undefined
  /** Set when the component unmounts, so pending async setup stops and cleans up. */
  let unmounted = false

  onMounted(async () => {
    /** Session created by this mount, disposed on any early exit. */
    let created: HistoireSession | undefined
    try {
      // Loaded on the client only: the SDK is not needed to render the page.
      const { createHistoireSession } = await import('@histoire/sdk')
      if (unmounted) {
        return
      }
      created = createHistoireSession({ url: new URL(withBase('/demo/'), location.origin).href })
      await created.connect()
      if (unmounted) {
        return void await created.dispose().catch(() => {})
      }
      await created.selection.select(target)
      /** Whether the docs are in dark mode. */
      const dark = () => document.documentElement.classList.contains('dark')
      const live = created
      /** Pushes the docs color scheme into the demo book. */
      const sync = () => live.settings.update({ colorScheme: dark() ? 'dark' : 'light', backgroundColor: dark() ? '#16171b' : '#ffffff' }).catch(() => {})
      observer = new MutationObserver(sync)
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
      await sync()
      session.value = live
    }
    catch {
      await created?.dispose().catch(() => {})
      session.value = null
      status.value = 'failed'
    }
  })
  onBeforeUnmount(() => {
    unmounted = true
    observer?.disconnect()
    // The provider unmounts its mounts with this component; the session is ours to dispose.
    void session.value?.dispose().catch(() => {})
  })

  return { session, status }
}
