import type { SessionField } from './session-labels.js'
import { onBeforeUnmount, shallowRef } from 'vue'

type Field = SessionField | 'agent'

/** Triangle from the last point on the owning row to the submenu's near edge. */
function headingToMenu(from: { x: number, y: number }, event: PointerEvent, panel: DOMRect) {
  const edge = from.x < panel.left ? panel.left : panel.right
  const progress = (event.clientX - from.x) / (edge - from.x)
  if (!(progress > 0 && progress <= 1)) return false
  const y = from.y + (event.clientY - from.y) / progress
  return y >= panel.top - 8 && y <= panel.bottom + 8
}

/** One active child per session picker, including the agent switcher. */
export function useSubmenuHover(panel: () => HTMLElement | undefined) {
  const active = shallowRef<{ field: Field, anchor: HTMLElement }>()
  let origin: { x: number, y: number } | undefined
  let pending: ReturnType<typeof setTimeout> | undefined

  /** Leaving a sibling cancels its deferred opening even across a teleport gap. */
  function cancel() {
    clearTimeout(pending)
  }
  onBeforeUnmount(cancel)

  /** Reset pointer history on selection and dismissal. */
  function close() {
    cancel()
    active.value = undefined
    origin = undefined
  }

  /** Click and keyboard always override pointer intent. */
  function open(field: Field, anchor: HTMLElement) {
    close()
    active.value = { field, anchor }
  }

  /** Defer switching only while crossing another row on the way to the open panel. */
  function hover(field: Field, event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const anchor = event.currentTarget as HTMLElement
    if (active.value?.field !== field) {
      const menu = panel()
      if (origin && menu && headingToMenu(origin, event, menu.getBoundingClientRect())) {
        cancel()
        pending = setTimeout(() => open(field, anchor), 300)
        return
      }
      open(field, anchor)
    }
    origin = { x: event.clientX, y: event.clientY }
  }

  /** Bind identical pointer, keyboard and touch behavior to each trigger. */
  function trigger(field: Field) {
    return {
      pointerenter: (event: PointerEvent) => hover(field, event),
      pointermove: (event: PointerEvent) => hover(field, event),
      pointerleave: cancel,
      click: (event: MouseEvent) => open(field, event.currentTarget as HTMLElement),
      keydown(event: KeyboardEvent) {
        if (event.key !== 'ArrowRight') return
        event.preventDefault()
        event.stopPropagation()
        open(field, event.currentTarget as HTMLElement)
      },
    }
  }
  return { active, trigger, close }
}
