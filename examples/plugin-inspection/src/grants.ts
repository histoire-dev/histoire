import type { CanvasScopedContext, FrameInspection, FrameScopedContext } from '@histoire/plugin-kit'
import type { HistoireInspectionCapabilities } from '@histoire/protocol'

/** Capabilities any of which makes the Inspection tab useful. */
const PANEL_CAPABILITIES: ReadonlyArray<keyof HistoireInspectionCapabilities> = ['variant', 'dom', 'components', 'accessibilityAudit', 'pick', 'highlightLease']

/**
 * Whether the frame can offer at least one inspection operation right now.
 * @param inspection Frame inspection handle, if the host provides one.
 */
export function canInspect(inspection: FrameInspection | undefined): inspection is FrameInspection {
  return !!inspection && PANEL_CAPABILITIES.some(capability => inspection.granted(capability))
}

/**
 * Inspection handle of the frame rendering the selected variant, if any is live. Tools use this
 * to decide availability: they only offer picking for the selected frame.
 * @param context Canvas-scoped context (needs the `frameContext` canvas capability).
 */
export function selectedFrameContext(context: CanvasScopedContext): FrameScopedContext | null {
  const target = context.selection.target
  if (!target || !context.canvas.frameContext) return null
  const geometry = context.canvas.frames().find(item => item.frame.target.storyId === target.storyId && item.frame.target.variantId === target.variantId)
  return geometry ? context.canvas.frameContext(geometry.frame.key) : null
}
