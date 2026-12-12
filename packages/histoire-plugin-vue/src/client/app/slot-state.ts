import type { Variant } from '@histoire/shared'
import { toRaw } from 'vue'

interface SlotState {
  /** Setup bindings owned by the bridge and absent from explicit initState. */
  implicit: Set<string>
  /** Stable views for the mount, render and controls state objects. */
  views: WeakMap<object, object>
}

/** Keep ownership local to a variant without serializing metadata into the shared state. */
const slots = new WeakMap<object, SlotState>()

/** Resolve the same owner across bundled and user Vue proxies. */
function getSlot(variant: Variant): SlotState {
  const owner = toRaw(variant)
  let slot = slots.get(owner)
  if (!slot) {
    slot = { implicit: new Set(), views: new WeakMap() }
    slots.set(owner, slot)
  }
  return slot
}

/** Distinguish shared setup bindings from fields returned by initState. */
export function registerSlotState(variant: Variant, initial: Record<string, unknown>, implicit: Record<string, unknown>) {
  getSlot(variant).implicit = new Set(Object.keys(implicit).filter(key => !Object.hasOwn(initial, key)))
}

/**
 * Object spread and v-bind should expose user fields only. Forward individual
 * reads and writes to the original reactive state, including shared controls.
 */
export function slotState(variant: Variant | null, state: Variant['state']) {
  if (!variant || !state) {
    return state
  }
  const slot = getSlot(variant)
  let view = slot.views.get(state)
  if (!view) {
    view = new Proxy(state, {
      ownKeys(target) {
        const keys = Reflect.ownKeys(target)
        // Proxy invariants require all sealed keys and non-configurable properties.
        if (!Object.isExtensible(target)) {
          return keys
        }
        return keys.filter((key) => {
          if (typeof key !== 'string') {
            return true
          }
          const hidden = key === '$data' || key === '_hPropDefs' || key === '_hPropState' || slot.implicit.has(key)
          return !hidden || !Reflect.getOwnPropertyDescriptor(target, key)?.configurable
        })
      },
    })
    slot.views.set(state, view)
  }
  return view
}
