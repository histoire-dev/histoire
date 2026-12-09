import { vi } from 'vitest'

/**
 * Fake Vite dev server for specs of the collection loop and websocket
 * handlers. Records module-graph invalidations, messages pushed with
 * `ws.send` (`{ event, payload }` for the 2-arg form, the raw payload for the
 * 1-arg form) and lets specs fire a registered `ws.on` handler via `emit`.
 */
export function createFakeDevServer() {
  const modules = new Map<string, any>()
  const sent: any[] = []
  const handlers = new Map<string, (payload: any, client: any) => any>()

  return {
    modules,
    sent,
    moduleGraph: {
      getModuleById: (id: string) => modules.get(id),
      invalidateModule: vi.fn((mod: any) => {
        mod.invalidated = true
      }),
    },
    ws: {
      on: (event: string, handler: (payload: any, client: any) => any) => handlers.set(event, handler),
      send: vi.fn((...args: any[]) => {
        sent.push(args.length === 1 ? args[0] : { event: args[0], payload: args[1] })
      }),
    },
    /** Fires the `histoire:dev-event` handler registered through `ws.on`. */
    emit: (payload: any, client: any) => handlers.get('histoire:dev-event')!(payload, client),
  }
}
