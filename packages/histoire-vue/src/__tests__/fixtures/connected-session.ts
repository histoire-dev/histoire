import type { HistoireSession } from '@histoire/sdk'
import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { expect } from 'vitest'
import { nextTick } from 'vue'
import { sourceFixture } from '../../../../histoire-sdk/src/__tests__/fixtures/session.js'

/**
 * Connected session over a `sourceFixture` with story `a:b` / variant `c` selected.
 * Pass an already customised fixture (e.g. a patched request handler) to reuse its transport.
 */
export async function connectedSession(fixture = sourceFixture()) {
  const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, fixture.adapters)
  await session.connect()
  await session.selection.select({ storyId: 'a:b', variantId: 'c' })
  return { fixture, session }
}

/**
 * Publish a settings-only snapshot: the snapshot object is replaced while catalog and
 * selection keep identity, so projections must stay referentially stable.
 */
export async function publishUnrelatedSettings(session: HistoireSession): Promise<void> {
  const before = session.getSnapshot()
  await session.settings.update({ checkerboard: !before.settings.checkerboard })
  const after = session.getSnapshot()
  expect(after).not.toBe(before)
  expect(after.catalog).toBe(before.catalog)
  await nextTick()
}
