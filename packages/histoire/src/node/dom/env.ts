import {
  JSDOM,
  VirtualConsole,
} from 'jsdom'
import { createCollectIndexedDb, createCollectWebSocket, installCollectObjectUrls } from './collect-globals.js'
import { restoreNativeEventGlobals } from './native-events.js'
import { populateGlobal } from './util.js'

/** Forwards collection console output and document errors to the terminal. */
function createCollectVirtualConsole() {
  // Collection only reads story metadata, never styles. jsdom's CSS parser rejects
  // valid CSS (e.g. `&:hover { @media … }`) from any injected `<style>`, so leave
  // out `css-parsing` and keep every other jsdom error type.
  return new VirtualConsole().forwardTo(globalThis.console, {
    jsdomErrors: ['not-implemented', 'resource-loading', 'unhandled-exception'],
  })
}

/** Installs one collection window and owns its resources until teardown. */
export function createDomEnv(base = '/') {
  const dom = new JSDOM(
    '<!DOCTYPE html>',
    {
      pretendToBeVisual: true,
      runScripts: 'dangerously',
      url: 'http://localhost:3000',
      virtualConsole: console && globalThis.console ? createCollectVirtualConsole() : undefined,
      includeNodeLocations: false,
      contentType: 'text/html',
    },
  )

  // Webpack discovers its public path from the document's entry script.
  // jsdom does not execute module scripts or load external resources here.
  const entry = dom.window.document.createElement('script')
  entry.type = 'module'
  entry.src = `${base}__histoire-collect.js`
  dom.window.document.head.append(entry)

  // The worker must accept the same MessageEvent constructor that collection
  // exposes below. Capture Node's EventTarget before populating the globals.
  const useNativeEvents = typeof globalThis.BroadcastChannel === 'function'
  const WorkerEventTarget = useNativeEvents ? globalThis.EventTarget : dom.window.EventTarget

  // Set on the window before populating, so teardown restores them with the rest.
  Object.assign(dom.window, {
    // Components can read matchMedia from ownerDocument.defaultView as well as window.
    matchMedia: dom.window.matchMedia ?? ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })),
    // Some modules start a worker at import time, before any story renders.
    // Keep metadata collection side-effect free, as with collection sockets.
    Worker: dom.window.Worker ?? class CollectWorker extends WorkerEventTarget {
      /** No script runs during collection, so retain ownership of transferables. */
      postMessage() {}

      /** No background thread or resources to release. */
      terminate() {}
    },
    WebSocket: createCollectWebSocket(dom.window.location.href),
    // jsdom has no `CSS` namespace, yet libraries (Vuetify) read the bare global
    // while their modules load. Collection renders nothing: no feature matches.
    CSS: dom.window.CSS ?? { supports: () => false },
    ...(dom.window.indexedDB ? {} : createCollectIndexedDb()),
  })
  installCollectObjectUrls(dom.window)

  const { keys, originals } = populateGlobal(globalThis, dom.window, { bindFunctions: true })

  // Node's BroadcastChannel builds its delivery events from global constructors.
  // Replacing them with jsdom's incompatible classes makes message delivery throw
  // on Node 24. Keep Node's pair while the native channel is available.
  if (useNativeEvents) {
    restoreNativeEventGlobals()
  }

  let destroyed = false
  /** Close timers/documents while their globals exist; retired cleanup is inert. */
  function destroy() {
    if (destroyed) return
    destroyed = true
    try {
      // Restoring globals alone leaves jsdom timers and documents alive across
      // every recollection in this persistent worker, retaining entire stories.
      dom.window.close()
    }
    finally {
      keys.forEach(key => delete globalThis[key])
      originals.forEach((descriptor, key) => {
        Object.defineProperty(globalThis, key, descriptor)
      })
    }
  }

  window.ResizeObserver = window.ResizeObserver || class ResizeObserver {
    disconnect(): void { /* noop */ }
    observe(_target: Element, _options?: ResizeObserverOptions): void { /* noop */ }
    unobserve(_target: Element): void { /* noop */ }
  }

  window.IntersectionObserver = window.IntersectionObserver || class IntersectionObserver {
    root: Element
    rootMargin: string
    /** Collection has no layout; retain the browser's default scroll margin. */
    scrollMargin = '0px 0px 0px 0px'
    thresholds: number[]
    disconnect(): void { /* noop */ }
    observe = (_target: Element) => void { /* noop */ }
    unobserve(_target: Element): void { /* noop */ }
    takeRecords(): IntersectionObserverEntry[] { return [] }
  }

  return {
    window: dom.window,
    destroy,
  }
}
