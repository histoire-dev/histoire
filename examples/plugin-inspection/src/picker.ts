import type { CanvasScopedContext, CanvasToolPointerEvent } from '@histoire/plugin-kit'
import type { HistoireInspectionOwner } from '@histoire/protocol'
import { HistoireSdkError, sameInspectionOwner } from '@histoire/protocol'
import { INSPECTION_TAB_ID } from './ids.js'

/** Detached pick result, tied to the frame and document that produced it. */
export interface InspectionPick {
  /** Selected CSS locator, absent when no element matched. */
  selector?: string
  /** Short feedback when selection failed. */
  message?: string
  /** Whether feedback describes a failed action. */
  failed?: boolean
  /** Owner that produced the result. */
  owner: HistoireInspectionOwner
  /** Exact canvas frame, including duplicate variants. */
  frameKey: string
}

/** Inputs of the picker gesture owner. */
export interface InspectionPickerOptions {
  /** Plugin lifetime; aborting it cancels pending work. */
  signal: AbortSignal
  /** Receives each finished or failed pick. */
  publish: (pick: InspectionPick) => void
}

/**
 * Own one finite picker gesture at a time; never retarget or reach another frame. Every pick is
 * bound to the frame under the pointer through its frame context, so it cannot read a different
 * frame, a replaced document or a retired frame.
 * @param options Lifetime and result sink.
 */
export function createInspectionPicker(options: InspectionPickerOptions) {
  let pending: AbortController | undefined
  let generation = 0

  /** Cancel only this tool's pending work. */
  function cancel(): void {
    generation++
    pending?.abort()
    pending = undefined
  }

  /**
   * Resolve a pointer release in the document's CSS pixels of the selected frame.
   * @param event Pointer event of the tool gesture.
   * @param context Canvas-scoped context of the viewport.
   */
  async function pick(event: CanvasToolPointerEvent, context: CanvasScopedContext): Promise<void> {
    cancel()
    const target = context.selection.target
    const hit = event.frame
    // Only the frame rendering the selected variant is inspected, whatever the pointer touched.
    if (!hit || !target || hit.target.storyId !== target.storyId || hit.target.variantId !== target.variantId) return
    const frame = context.canvas.frameContext?.(hit.key)
    const inspection = frame?.inspection
    const owner = inspection?.owner
    if (!frame || !inspection || !owner || !inspection.granted('pick')) return
    const point = context.canvas.viewportToFrame?.(hit.key, event.viewport)
    const geometry = context.canvas.frames().find(item => item.frame.key === hit.key)
    if (!point || !geometry || !Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.y < 0 || point.x > geometry.rect.width || point.y > geometry.rect.height) return
    const request = generation
    const controller = new AbortController()
    pending = controller
    const abort = () => controller.abort()
    options.signal.addEventListener('abort', abort, { once: true })
    /** The result still belongs to this gesture, document and frame. */
    const current = () => {
      const live = inspection.owner
      return request === generation && !controller.signal.aborted && !inspection.signal.aborted && !!live && sameInspectionOwner(live, owner)
    }
    try {
      const result = await inspection.pick({ ...point, signal: controller.signal })
      if (!current() || !sameInspectionOwner(result.owner, owner)) return
      options.publish({ owner, frameKey: hit.key, ...(result.matched && result.selector ? { selector: result.selector } : { message: 'No element at this point' }) })
      context.navigation.openInspectorTab(INSPECTION_TAB_ID)
    }
    catch (error) {
      if (current()) {
        const message = error instanceof HistoireSdkError ? error.message.replace(/preview/gi, 'variant') : error instanceof Error ? error.message : 'Could not pick element'
        options.publish({ owner, frameKey: hit.key, failed: true, message })
        context.navigation.openInspectorTab(INSPECTION_TAB_ID)
      }
    }
    finally {
      options.signal.removeEventListener('abort', abort)
      if (request === generation) pending = undefined
    }
  }

  return { pick, cancel }
}
