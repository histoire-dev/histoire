import type { UiScreenshotRequest } from '@histoire/shared'
import type { Mock } from 'vitest'
import type { Context } from '../../../context.js'
import { Buffer } from 'node:buffer'
import { createExecutionService } from '../../../runtime/execution-service.js'
import { installUiHttpRouter } from '../../../server/ui-channel/http.js'
import { registerScreenshotSetupChannel } from '../../../server/ui-channel/screenshot-setup.js'
import { registerScreenshotChannel } from '../../../server/ui-channel/screenshot.js'
import { createMcpPreviewHtmlMiddleware } from '../../../vite/mcp-preview-html.js'
import { uiChannelFixture } from '../ui-channel.js'

type CaptureTargets = UiScreenshotRequest['targets']

/**
 * Valid capture request for a set of catalog targets.
 * @param requestId Correlation id.
 * @param targets Story/variant pairs to capture.
 * @param overrides Fields replacing the defaults (480x320, scale 1, transparent PNG).
 */
export function captureRequest(requestId: string, targets: CaptureTargets, overrides: Partial<UiScreenshotRequest> = {}): UiScreenshotRequest {
  return { requestId, targets, viewport: { width: 480, height: 320 }, scale: 1, format: 'png', background: 'transparent', ...overrides }
}

/**
 * Project context whose catalog accepts every given target.
 * @param root Project root directory.
 * @param targets Targets the catalog should contain.
 */
export function catalogContext(root: string, targets: CaptureTargets): Context {
  return {
    root,
    mode: 'dev',
    storyFiles: targets.map(target => ({ story: { id: target.storyId, variants: [{ id: target.variantId }] } })),
    config: { backgroundPresets: [], theme: { defaultColorScheme: 'light' } },
  } as Context
}

/**
 * Registers the real screenshot channel against an inspectable socket with one controlled browser launcher.
 * @param context Project context (see {@link catalogContext}).
 * @param launch Browser session launcher of the preview browser fixture.
 */
export function screenshotChannelFixture(context: Context, launch: unknown) {
  const value = uiChannelFixture()
  installUiHttpRouter(value.server)
  createMcpPreviewHtmlMiddleware(value.server)
  ;(value.server as { resolvedUrls?: { local: string[] } }).resolvedUrls = { local: ['http://localhost:6006/'] }
  const execution = createExecutionService()
  registerScreenshotChannel(context, value.server, value.channel, execution, () => true, { launch } as any)
  return { ...value, execution }
}

/**
 * Registers the real screenshot setup handler against an inspectable socket and execution lane.
 * @param ctx Project context.
 * @param isActive Whether the owning generation is still active.
 */
export function setupChannelFixture(ctx: Context, isActive: () => boolean = () => true) {
  const value = uiChannelFixture()
  const execution = createExecutionService()
  registerScreenshotSetupChannel(ctx, value.channel, execution, isActive)
  return { ...value, execution }
}

/** Builds a valid neutral 320 by 240 PNG header accepted by setup's probe decoder. */
export function probePng(): Buffer {
  const png = Buffer.alloc(57)
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png, 0)
  png.writeUInt32BE(13, 8)
  png.write('IHDR', 12, 'ascii')
  png.writeUInt32BE(320, 16)
  png.writeUInt32BE(240, 20)
  png[24] = 8
  png[25] = 2
  png.writeUInt32BE(0, 33)
  png.write('IDAT', 37, 'ascii')
  png.writeUInt32BE(0, 45)
  png.write('IEND', 49, 'ascii')
  return png
}

/**
 * Public Playwright-shaped external driver; setup discovery and acquisition stay real.
 * @param launch The `chromium.launch` mock the test controls.
 */
export function availableDriver(launch: Mock) {
  return {
    status: 'available',
    driver: {
      packageName: 'playwright',
      resolvedPath: '/external/playwright/index.mjs',
      version: '1.50.0',
      chromium: { launch, executablePath: () => '/external/chromium' },
    },
  }
}
