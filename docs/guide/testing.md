# Story tests

Choose **Run** for one variant or **Run all** for the project. The Tests pane shows results after you run tests. Development runs reuse the story catalog and discover tests as each variant runs in a browser iframe. Tests use your project's Vitest installation and can use Vitest mocks. See [Mocking](./mocking.md) for modules and the network.

## Install Vitest browser runtime

Install Vitest 5 and its Playwright provider in the project:

```bash
pnpm add -D vitest@^5.1.1 @vitest/browser-playwright@^5.1.1 playwright
```

Keep `vitest` and `@vitest/browser-playwright` on the same version. Histoire uses the project's installation. A matched Vitest 4 pair from 4.1.10 onward also works.

This remains required for development story tests even when the screenshot setup uses an already installed Chrome/Edge or the optional `playwright-core` driver. Screenshot browser discovery does not configure or replace the project Vitest browser runner; see [browser setup](./mcp.md#browser-setup) for that separate path.

## Register story tests

Register tests with `onTest` in the story and import assertions and helpers from `vitest`. Use the provided `canvas` to inspect the rendered variant.

```ts
import { onTest } from 'histoire/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

onTest(({ canvas }) => {
  describe('button', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('renders label', () => {
      expect(canvas.textContent).toContain('Save')
    })
  })
})
```

Run the tests from your project:

```bash
pnpm histoire test
```

Histoire supports `describe`/`suite`, `it`/`test`, `.only`, `.skip`, `.todo`, standard before and after hooks, `onTestFinished`, and `onTestFailed`. It skips benchmarks.

Each test case gets an isolated story mount in the workbench and in `histoire test`. Vue, React, Svelte and vanilla test mounts configure only the selected variant. Suite hooks wrap each mount. Set [`test.maxWorkers`](../reference/config.md#test-maxworkers) to limit concurrency. Histoire defaults to half the CPUs or fewer when memory is short.

Mock dependencies as described in [Mocking](./mocking.md).

Keep tests that use low-level Vitest runner classes, snapshot assertions, artifacts, or fake timers in regular Vitest spec files. Those calls report an error in story tests.

![A story with a mocked module: passing, failing, skipped and todo tests](/blog/since-beta-1/tests.png)

## State ownership

The story iframe owns live variant state. The workbench keeps a serializable copy for generic controls, URLs, and presets. A newly mounted story starts from its own state.

Custom `#controls` content runs in a separate iframe with the same story environment and Vitest mock support. The workbench relays serializable edits between the story and controls frames.

Keep functions, class instances, Maps, DOM nodes, and other non-serializable values in the iframe that creates them. Use serializable fields to coordinate state across frames.

## Slow stories

For slow imports or mounts, increase [`test.storyCollectTimeout`](../reference/config.md#test-storycollecttimeout). This timeout also covers startup and render readiness.

To run the tests from the terminal, see the [dev console](./dev-console.md#terminal-tests).

## Errors outside tests

A story that throws outside its test cases (failed import, mount timeout, uncaught error or rejection) fails the run without discarding results of other variants. When the error can be traced to a variant, that variant gets a failed `Variant error` result; otherwise the run reports it as a whole.

## Accessibility checks

Install the [official accessibility plugin](./plugins/a11y.md) and set `HstA11y({ test: true })` to run an axe-core test on a fresh mount of each variant, including variants without their own tests. Violations fail by default. Checks that need manual review are informational.
