---
name: histoire-testing
description: Write or troubleshoot Histoire browser story tests with onTest, Vitest, module mocks and histoire/network fetch handlers. Use for deterministic story fixtures and variant interactions.
---

# Exercise a mounted variant

Check the project's Vitest and `@vitest/browser-playwright` versions together. Use a matched pair (4.1.10+ within v4, or 5.1.1+ within v5) and `playwright`. A screenshot driver alone cannot run these tests.

Import `onTest` from `histoire/client` in the story. Register in Vue script setup, or at module scope in React so renders cannot register duplicate cases. Use the supplied canvas to target the mounted variant. Each case gets a fresh mount.

For a counter that starts at zero and renders its count in a button:

```ts
import { onTest } from 'histoire/client'
import { expect, it, vi } from 'vitest'

onTest(({ canvas }) => {
  it('increments the count', async () => {
    const button = canvas.querySelector('button')
    if (!button) {
      throw new Error('Missing counter button')
    }
    expect(button.textContent).toBe('0')
    button.click()
    await vi.waitFor(() => {
      expect(canvas.querySelector('button')?.textContent).toBe('1')
    })
  })
})
```

Match the interaction to the actual fixture. Wait for the observable result. Keep fake timers, snapshots, artifacts and low-level runner APIs in regular Vitest specs.

## Choose a mock boundary

- For module imports, place `vi.mock('./service', () => ({ load: vi.fn() }))` at module scope in the story (normal script block in Vue). Resolve paths from the story. Vitest hoists factories. Clear call history between cases and restore spies after use.
- For browser fetch, install `msw`. Register shared handlers at the top level of the configured setup file so they cover application startup:

```ts
import { mockNetworkDefaults } from 'histoire/network'
import { http, HttpResponse } from 'msw'

mockNetworkDefaults(http.get('/api/items', () => HttpResponse.json([])))
```

In a variant's `setupApp`, call `mockNetwork` from `histoire/network` with all overrides together. Each call replaces the previous overrides. These handlers wrap the story document's `window.fetch`. Requests outside that boundary need their own fixtures.

On a clean CI runner using Playwright-managed Chromium, install the browser and OS dependencies during provisioning (`pnpm exec playwright install --with-deps chromium`). Run the case in the workbench, then `pnpm exec histoire test` from the book root. Check collection and mount failures even when assertions passed. Diagnose slow imports and setup before changing `test.storyCollectTimeout`.
