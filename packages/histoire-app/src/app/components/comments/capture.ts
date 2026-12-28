import type { CanvasFrames } from '../../composables/canvas-settings.js'
import type { AiThreads } from '../../stores/ai-threads.js'
import type { CanvasStore } from '../../stores/canvas.js'
import { getHistoireTargetKey } from '@histoire/protocol'
import { onBeforeUnmount, ref } from 'vue'
import { captureFrameScreenshot } from '../../util/frame-screenshot.js'
import { useCaptureDiscoveryPause } from '../panes/tests/capture.js'

/**
 * Pinned draft and reply screenshots; owns one correlated request on the existing screenshot executor.
 * @param model Threads store holding the canvas draft.
 * @param frames Registered canvas frames.
 * @param canvas Canvas store with frame preferences.
 */
export function useCommentScreenshot(model: AiThreads, frames: CanvasFrames, canvas: CanvasStore) {
  const requestId = ref('')
  useCaptureDiscoveryPause(requestId)
  let controller: AbortController | undefined
  onBeforeUnmount(() => controller?.abort())
  /** Use the pin's exact frame even when another grid cell is selected. */
  async function captureVariant(context: { storyId: string, variantId?: string }) {
    if (!context?.variantId || !model.available.value || requestId.value) return
    const frame = frames.getFrame(getHistoireTargetKey({ storyId: context.storyId, variantId: context.variantId }))
    if (!frame) throw new Error('Screenshot unavailable. Retry capture.')
    controller = new AbortController()
    requestId.value = 'pending'
    try {
      const file = await captureFrameScreenshot(frame, canvas, { signal: controller.signal, onRequest: id => requestId.value = id })
      return file.path
    }
    finally { requestId.value = '' }
  }

  return { requestId,
    /** The reply prompt copies the generated screenshot into its own attachments. */
    async captureReply() {
      const thread = model.selectedThread.value
      if (thread?.anchor && thread.context) return captureVariant(thread.context)
    },
    /** Only update the draft that requested the screenshot. */
    async capture() {
      const draft = model.draft.value
      if (!draft?.context) return
      try {
        const screenshot = await captureVariant(draft.context)
        const current = model.draft.value
        if (screenshot && current?.id === draft.id) model.draft.value = { ...current, screenshot }
      }
      catch (error) {
        if (!controller?.signal.aborted) model.error.value = error instanceof Error ? error.message : 'Screenshot unavailable. Retry capture.'
      }
    },
    /** Detach the draft's screenshot; the stored file stays in the screenshots folder. */
    remove() {
      const draft = model.draft.value
      if (draft) model.draft.value = { ...draft, screenshot: undefined }
    } }
}
