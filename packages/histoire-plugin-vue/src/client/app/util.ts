import {
  isRef as _isRef,
  unref as _unref,
  watch as _watch,
} from '@histoire/vendors/vue'
import { isRef, unref, watch } from 'vue'

const isObject = val => val !== null && typeof val === 'object'

/**
 * Using external/user Vue
 */
export function toRawDeep(val, seen = new WeakMap()) {
  const unwrappedValue = isRef(val) ? unref(val) : val

  if (typeof unwrappedValue === 'symbol') {
    return unwrappedValue.toString()
  }

  if (!isObject(unwrappedValue)) {
    return unwrappedValue
  }

  if (seen.has(unwrappedValue)) {
    return seen.get(unwrappedValue)
  }

  if (Array.isArray(unwrappedValue)) {
    const result = []
    seen.set(unwrappedValue, result)
    result.push(...unwrappedValue.map(value => toRawDeep(value, seen)))
    return result
  }
  else {
    const result = {}
    seen.set(unwrappedValue, result)
    toRawObject(unwrappedValue, result, seen)
    return result
  }
}

function toRawObject(obj: Record<any, any>, target: Record<any, any>, seen = new WeakMap()) {
  Object.keys(obj).forEach((key) => {
    target[key] = toRawDeep(obj[key], seen)
  })
}

/**
 * Using bundled Vue
 */
export function _toRawDeep(val, seen = new WeakMap()) {
  const unwrappedValue = _isRef(val) ? _unref(val) : val

  if (typeof unwrappedValue === 'symbol') {
    return unwrappedValue.toString()
  }

  if (!isObject(unwrappedValue)) {
    return unwrappedValue
  }

  if (seen.has(unwrappedValue)) {
    return seen.get(unwrappedValue)
  }

  if (Array.isArray(unwrappedValue)) {
    const result = []
    seen.set(unwrappedValue, result)
    result.push(...unwrappedValue.map(value => _toRawDeep(value, seen)))
    return result
  }
  else {
    const result = {}
    seen.set(unwrappedValue, result)
    _toRawObject(unwrappedValue, result, seen)
    return result
  }
}

function _toRawObject(obj: Record<any, any>, target: Record<any, any>, seen = new WeakMap()) {
  Object.keys(obj).forEach((key) => {
    target[key] = _toRawDeep(obj[key], seen)
  })
}

/** Plain data object (or a reactive proxy of one): safe to merge serialized state into. */
function isPlainObject(value: unknown): value is Record<string, any> {
  if (!isObject(value) || Array.isArray(value)) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/**
 * Reconcile a local Vue snapshot in place. Only remove keys that disappeared
 * since this producer's previous snapshot. Other bindings and partial patches
 * may share the same target. Keep snapshots detached from reactive writes.
 */
function reconcileState(
  target: Record<string, any>,
  state: Record<string, any>,
  previous?: Record<string, any>,
  graph = { targets: new WeakMap<object, object>(), claimed: new WeakSet<object>() },
  bindings = false,
) {
  graph.targets.set(state, target)
  graph.claimed.add(target)
  // Top-level story bindings are accessors. Only their contents belong to sync.
  if (!bindings && previous) {
    for (const key of Object.keys(previous)) {
      if (!Object.hasOwn(state, key)) {
        Reflect.deleteProperty(target, key)
      }
    }
  }

  for (const key of Object.keys(state)) {
    if (key === '__proto__' || (bindings && !Object.hasOwn(target, key))) {
      continue
    }
    const current = target[key]
    const value = state[key]
    if (Object.is(current, value) || (previous && Object.hasOwn(previous, key) && Object.is(previous[key], value))) {
      continue
    }
    if (isObject(current) && !Array.isArray(current) && !isPlainObject(current)) {
      continue
    }

    let next = value
    if (isObject(value)) {
      if (graph.targets.has(value)) {
        next = graph.targets.get(value)
      }
      else {
        const array = Array.isArray(value)
        // Two fields may have shared a record before an options replacement.
        // Reusing that target twice would overwrite one field with the other.
        const compatible = !graph.claimed.has(current) && (array ? Array.isArray(current) : isPlainObject(current))
        next = compatible ? current : array ? [] : {}
        reconcileState(next, value, compatible ? previous?.[key] : undefined, graph)
      }
    }
    if (!Object.is(current, next)) {
      Reflect.set(target, key, next)
    }
  }
  if (Array.isArray(target) && Array.isArray(state) && target.length !== state.length) {
    target.length = state.length
  }
}

/** Update only bindings owned by this story, preserving local instances and read-only values. */
export function applyStateToBindings(target: Record<string, any>, state: Record<string, any>, previous?: Record<string, any>) {
  reconcileState(target, state, previous, undefined, true)
}

/**
 * Watch detached snapshots so each side can reconcile its own edits. An echo
 * already matches its destination and makes no writes. No change event is
 * reserved for suppression, so a no-op cannot swallow the next user edit.
 */
export function syncStateBundledAndExternal(bundledState, externalState, applyExternal: typeof applyStateToBindings = reconcileState) {
  const stopBundled = _watch(() => _toRawDeep(bundledState), (value, previous) => {
    // On remount the retained variant supersedes the new story's defaults.
    // Use those defaults as the baseline for pruning stale nested selections.
    applyExternal(externalState, value, previous ?? toRawDeep(externalState))
  }, { immediate: true })

  const stopExternal = watch(() => toRawDeep(externalState), (value, previous) => {
    reconcileState(bundledState, value, previous)
  })

  return {
    /** Stop both watchers before their variant is retired. */
    stop() {
      stopBundled()
      stopExternal()
    },
  }
}
