/** Minimal page surface needed to run the mount script (Playwright pages satisfy it). */
export interface MountPreviewPage {
  /** Evaluates a script string in the host page. */
  evaluate: (script: string) => Promise<unknown>
}

/** Inputs of one embedded preview mount. */
export interface MountPreviewOptions {
  /** Book/preview server URL the SDK session connects to. */
  url: string
  /** Story selected before mounting. */
  storyId: string
  /** Variant selected before mounting. */
  variantId: string
  /** Keep the mounted handle on `window.primary` (default true). Disable when a test asserts the session is garbage collected. */
  exposePrimary?: boolean
}

/**
 * Connects an SDK session on the host page, selects a variant and mounts the
 * preview surface into `#mount`, resolving once the preview is ready.
 * Leaves `window.session` (and `window.primary` unless disabled) for follow-up evaluations.
 * The script is a string because the SDK is imported by the page, not by Vitest's module graph.
 * @param page Host page that serves `/sdk.js` and owns a `#mount` element.
 * @param options Server URL and the selection to mount.
 */
export async function mountPreview(page: MountPreviewPage, options: MountPreviewOptions): Promise<void> {
  const { url, storyId, variantId, exposePrimary = true } = options
  const mount = `session.mount(document.querySelector('#mount'),{surface:'preview'})`
  const mounted = exposePrimary ? `window.primary=${mount};await primary.ready` : `await ${mount}.ready`
  await page.evaluate(`(async()=>{const {createHistoireSession}=await import('/sdk.js');window.session=createHistoireSession({url:${JSON.stringify(url)}});await session.connect();await session.selection.select({storyId:${JSON.stringify(storyId)},variantId:${JSON.stringify(variantId)}});${mounted}})()`)
}
