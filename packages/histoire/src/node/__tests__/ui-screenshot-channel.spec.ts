import type { UiScreenshotRequest } from '@histoire/shared'
import { Buffer } from 'node:buffer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { listScreenshotFiles, saveScreenshotFile, screenshotFilePathForBudget } from '../server/ui-channel/files.js'
import { UI_CHANNEL_BYTES } from '../server/ui-channel/validation.js'
import { PREVIEW_PNG } from './utils/mcp/preview-browser.js'
import { createPreviewPng } from './utils/mcp/preview-png.js'
import { catalogContext, screenshotChannelFixture } from './utils/mcp/ui-screenshot-harness.js'
import { useTempDir } from './utils/with-temp-dir.js'

const preview = await vi.hoisted(async () => {
  const { createPreviewBrowserFixture } = await import('./utils/mcp/preview-browser.js')
  return createPreviewBrowserFixture()
})

vi.mock('../runtime/browser/dependencies.js', () => ({
  resolvePreviewBrowser: async () => preview.launch,
}))

/** Capture options whose input fits while every exact successful receipt does not. */
function oversizedCapture(): UiScreenshotRequest {
  return {
    requestId: 'capture-correlation',
    targets: Array.from({ length: 64 }, (_, index) => ({ storyId: `story-${index}-${'s'.repeat(420)}`, variantId: `variant-${index}-${'v'.repeat(420)}` })),
    viewport: { width: 480, height: 320 },
    scale: 1,
    format: 'png',
    background: 'transparent',
  }
}

afterEach(async () => {
  preview.screenshot.mockReset().mockImplementation(async () => PREVIEW_PNG)
})

describe('bounded screenshot channel replies', () => {
  it('captures exact small positive viewport dimensions without clamping', async () => {
    const root = await useTempDir('histoire-ui-screenshot-small-')
    const input: UiScreenshotRequest = {
      requestId: 'small-capture',
      targets: [{ storyId: 'story', variantId: 'variant' }],
      viewport: { width: 128, height: 96 },
      scale: 1,
      format: 'png',
      background: 'transparent',
    }
    const value = screenshotChannelFixture(catalogContext(root, input.targets), preview.session.launch)
    preview.newContext.mockClear()
    preview.screenshot.mockResolvedValueOnce(createPreviewPng(128, 96))

    await value.request('histoire:ui:screenshot', input)

    expect(preview.newContext).toHaveBeenCalledWith(expect.objectContaining({ viewport: { width: 128, height: 96 } }))
    expect(value.client.send.mock.calls[0][1]).toMatchObject({ files: [{ storyId: 'story', variantId: 'variant' }] })
    await value.channel.close()
    await value.execution.close()
  })

  it.each([
    [{ width: 0, height: 96 }, 'Screenshot viewport width must be an integer between 1 and 3840'],
    [{ width: 128, height: 1.5 }, 'Screenshot viewport height must be an integer between 1 and 2160'],
  ])('returns a fixed field-specific error for invalid viewport %j', async (viewport, message) => {
    const root = await useTempDir('histoire-ui-screenshot-invalid-size-')
    const input = {
      requestId: 'invalid-size',
      targets: [{ storyId: 'story', variantId: 'variant' }],
      viewport,
      scale: 1,
      format: 'png',
      background: 'transparent',
    }
    const value = screenshotChannelFixture(catalogContext(root, (input as UiScreenshotRequest).targets), preview.session.launch)
    const enqueue = vi.spyOn(value.execution, 'enqueue')

    await value.request('histoire:ui:screenshot', input)

    expect(enqueue).not.toHaveBeenCalled()
    expect(value.client.send.mock.calls[0][1]).toMatchObject({ requestId: 'invalid-size', error: { code: 'invalid', message } })
    await value.channel.close()
    await value.execution.close()
  })

  it('rejects a valid 64-target capture before writing receipts that cannot fit one correlated event', async () => {
    const root = await useTempDir('histoire-ui-screenshot-channel-')
    const input = oversizedCapture()
    const value = screenshotChannelFixture(catalogContext(root, input.targets), preview.session.launch)
    const enqueue = vi.spyOn(value.execution, 'enqueue')
    expect(Buffer.byteLength(JSON.stringify(input))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)

    await value.request('histoire:ui:screenshot', input)

    expect(enqueue).not.toHaveBeenCalled()
    expect(value.client.send).toHaveBeenCalledOnce()
    const [event, result] = value.client.send.mock.calls[0]
    expect(event).toBe('histoire:ui:screenshot-result')
    expect(result).toMatchObject({ requestId: input.requestId, error: { code: 'invalid' } })
    expect(Buffer.byteLength(JSON.stringify({ type: 'custom', event, data: result }))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    expect(await listScreenshotFiles(root)).toEqual([])
    await value.channel.close()
    await value.execution.close()
  })

  it('delivers every exact receipt when a 64-target capture fits its correlated event', async () => {
    const root = await useTempDir('histoire-ui-screenshot-receipts-')
    const input = { ...oversizedCapture(), requestId: 'all-receipts', targets: Array.from({ length: 64 }, (_, index) => ({ storyId: `story-${index}`, variantId: `variant-${index}` })) }
    const value = screenshotChannelFixture(catalogContext(root, input.targets), preview.session.launch)

    await value.request('histoire:ui:screenshot', input)

    expect(value.client.send).toHaveBeenCalledOnce()
    const [event, result] = value.client.send.mock.calls[0]
    expect(event).toBe('histoire:ui:screenshot-result')
    expect(result).toEqual({ requestId: input.requestId, files: expect.any(Array) })
    expect(result.files.map((file: { storyId: string, variantId: string }) => [file.storyId, file.variantId])).toEqual(input.targets.map(target => [target.storyId, target.variantId]))
    expect(Buffer.byteLength(JSON.stringify({ type: 'custom', event, data: result }))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    expect(Buffer.byteLength(JSON.stringify({ type: 'custom', event, data: result })) + 8 * 1024).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    await value.channel.close()
    await value.execution.close()
  })

  it('reserves setup diagnostic bytes once before admitting a near-limit 64-target result', async () => {
    const root = await useTempDir('histoire-ui-screenshot-reserve-')
    const input = {
      ...oversizedCapture(),
      requestId: 'reserved-result',
      targets: Array.from({ length: 64 }, (_, index) => ({ storyId: `story-${index}-${'s'.repeat(330)}`, variantId: `variant-${index}-${'v'.repeat(330)}` })),
    }
    const files = input.targets.map(target => ({ path: screenshotFilePathForBudget(target, input.format), storyId: target.storyId, variantId: target.variantId }))
    const frame = { type: 'custom', event: 'histoire:ui:screenshot-result', data: { requestId: input.requestId, files } }
    expect(Buffer.byteLength(JSON.stringify(input))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    expect(Buffer.byteLength(JSON.stringify(frame))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    expect(Buffer.byteLength(JSON.stringify(frame)) + 8 * 1024).toBeGreaterThan(UI_CHANNEL_BYTES)

    const value = screenshotChannelFixture(catalogContext(root, input.targets), preview.session.launch)
    const enqueue = vi.spyOn(value.execution, 'enqueue')
    await value.request('histoire:ui:screenshot', input)

    expect(enqueue).not.toHaveBeenCalled()
    expect(value.client.send).toHaveBeenCalledWith('histoire:ui:screenshot-result', { requestId: input.requestId, error: { code: 'invalid', message: 'Capture result exceeds the 64 KB channel limit' } })
    await value.channel.close()
    await value.execution.close()
  })

  it('preserves escaped list correlation and exact whole file rows within the real custom-event budget', async () => {
    const root = await useTempDir('histoire-ui-screenshot-list-')
    const requestId = '\u0001'.repeat(256)
    const storyId = 's'.repeat(1_480)
    const variantId = 'v'.repeat(1_480)
    const value = screenshotChannelFixture(catalogContext(root, []), preview.session.launch)
    await Promise.all(Array.from({ length: 20 }, () => saveScreenshotFile(root, { storyId, variantId }, 'png', PREVIEW_PNG)))

    await value.request('histoire:ui:screenshot-list', { requestId })

    expect(value.client.send).toHaveBeenCalledOnce()
    const [event, result] = value.client.send.mock.calls[0]
    expect(event).toBe('histoire:ui:screenshot-list-result')
    expect(result.requestId).toBe(requestId)
    expect(result.files.length).toBeGreaterThan(0)
    expect(result.files.length).toBeLessThan(20)
    expect(result.files).toEqual(expect.arrayContaining([expect.objectContaining({ storyId, variantId })]))
    expect(Buffer.byteLength(JSON.stringify({ type: 'custom', event, data: result }))).toBeLessThanOrEqual(UI_CHANNEL_BYTES)
    await value.channel.close()
    await value.execution.close()
  })
})
