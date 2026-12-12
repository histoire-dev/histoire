import type { SvelteStorySetupApi, SvelteStorySetupHandler } from '../helpers.js'
import { registerStoryExecutionTargetResolver, withStoryExecution } from '@histoire/shared'
import * as svelte from 'svelte'

/** Svelte descendants inherit their actual root target, including later conditional children. */
const actorContext = '__HST_STORY_MOUNT_TARGET__'
registerStoryExecutionTargetResolver('svelte', () => svelte.getContext<Node | undefined>(actorContext))

type SetupModule = Record<string, unknown>

const setupHookNames = [
  'setupSvelte3',
  'setupSvelte4',
  'setupSvelte5',
] as const

export interface MountedSvelteComponent {
  app: any
  destroy: () => void
}

export interface LegacyStateApi {
  captureState: () => Record<string, any> | null
  injectState: (state: Record<string, any>) => void
}

function loadSvelteModule(moduleId: string) {
  return import(/* @vite-ignore */ moduleId)
}

export async function mountSvelteComponent(
  component: any,
  options: Record<string, any>,
  mode: 'auto' | 'client' | 'server-compat' = 'auto',
): Promise<MountedSvelteComponent> {
  options = { ...options, context: new Map(options.context ?? []) }
  options.context.set(actorContext, options.target)
  // Each branch below runs the story's setup code synchronously, so wrapping it
  // attributes the `onTest(...)` calls it emits to THIS mount — several mounts of
  // the same story coexist in one page and share the ambient test registry.
  if (mode !== 'server-compat') {
    if (typeof (svelte as any)?.mount === 'function') {
      const app = withStoryExecution(() => (svelte as any).mount(component, options), options.target)
      return {
        app,
        destroy: () => {
          if (typeof (svelte as any).unmount === 'function') {
            ;(svelte as any).unmount(app)
          }
          else {
            app?.$destroy?.()
          }
        },
      }
    }
  }

  try {
    // eslint-disable-next-line new-cap
    const app = withStoryExecution(() => new component(options), options.target)
    return {
      app,
      destroy: () => {
        app?.$destroy?.()
      },
    }
  }
  catch (error) {
    const legacyModuleId = ['svelte', 'legacy'].join('/')
    const legacy = await loadSvelteModule(legacyModuleId).catch(() => null)
    if (typeof legacy?.createClassComponent === 'function') {
      const app = withStoryExecution(() => legacy.createClassComponent({
        component,
        ...options,
      }), options.target)
      return {
        app,
        destroy: () => {
          app?.$destroy?.()
        },
      }
    }

    throw error
  }
}

/** Read compiled Svelte 5 story accessors or Svelte 4 runtime hooks. */
export function getLegacyStateApi(app: any): LegacyStateApi | null {
  if (app?.__histoireState) {
    return app.__histoireState
  }
  if (typeof app?.$capture_state !== 'function' || typeof app?.$inject_state !== 'function') {
    return null
  }

  // Svelte 4 emits an `if (key in props)` guard per writable binding. Record
  // those keys once, reporting every property absent so no assignments run.
  const writable: string[] = []
  app.$inject_state(new Proxy({}, {
    has(_, key) {
      if (typeof key === 'string') writable.push(key)
      return false
    },
  }))

  return {
    /** Keep imports and constants out of the state cloned between frames. */
    captureState() {
      const state = app.$capture_state()
      return Object.fromEntries(writable.map(key => [key, state[key]]))
    },
    injectState: (state) => {
      app.$inject_state(state)
    },
  }
}

export async function callSetupFunctions(
  generatedSetup: SetupModule,
  setup: SetupModule,
  setupApi: SvelteStorySetupApi,
  variantSetupApp?: SvelteStorySetupHandler | null,
  target?: Node,
) {
  for (const hookName of setupHookNames) {
    const generatedHook = generatedSetup[hookName] as SvelteStorySetupHandler | undefined
    if (typeof generatedHook === 'function') {
      await withStoryExecution(() => generatedHook(setupApi), target)
    }

    const setupHook = setup[hookName] as SvelteStorySetupHandler | undefined
    if (typeof setupHook === 'function') {
      await withStoryExecution(() => setupHook(setupApi), target)
    }
  }

  if (typeof variantSetupApp === 'function') {
    await withStoryExecution(() => variantSetupApp(setupApi), target)
  }
}

export function createWrappedComponent(Wrap: any, controlComponent: any) {
  function ProxyWrap(anchorOrOptions: any, props?: any) {
    if (new.target) {
      return new Wrap({
        ...anchorOrOptions,
        props: {
          ...anchorOrOptions?.props,
          controlComponent,
        },
      })
    }

    // Svelte 5 implements bind:value using a getter/setter pair. Spreading
    // props would replace it with a snapshot and disconnect the parent.
    return Wrap(anchorOrOptions, Object.defineProperties({ controlComponent }, Object.getOwnPropertyDescriptors(props ?? {})))
  }

  if (Wrap?.element) {
    ProxyWrap.element = Wrap.element
  }

  return ProxyWrap
}
