# Mocking

Stories and story tests render real components, which often call a backend, read a module with side effects, or wait on a service you don't control. Mock those dependencies so every variant renders the same thing on every run.

Histoire has two tools: `vi.mock` for modules, and `histoire/network` for `fetch` requests. Both need no change to the component under test.

## Mock a module {#modules}

> Requires the [Vitest browser runtime](./testing.md#install-vitest-browser-runtime).

Call `vi.mock` in the story file, next to the imports. Vitest's own hoisting applies, so the mock is registered before the story imports the module. Paths resolve from the story file.

::: code-group

```vue [Greeting.story.vue]
<script lang="ts">
import { describe, expect, it, vi } from 'vitest'
import { getGreeting } from './greeting'

vi.mock('./greeting', () => ({
  getGreeting: vi.fn((name: string) => `Mocked for ${name}`),
}))
</script>

<script setup lang="ts">
import { onTest } from 'histoire/client'
import Greeting from './Greeting.vue'

onTest(({ canvas }) => {
  describe('greeting', () => {
    it('uses the mocked module', () => {
      expect(canvas.textContent).toContain('Mocked for')
      expect(getGreeting).toHaveBeenCalled()
    })
  })
})
</script>

<template>
  <Story title="Greeting">
    <Variant title="Default">
      <Greeting />
    </Variant>
  </Story>
</template>
```

```vue [Greeting.vue]
<script setup lang="ts">
import { getGreeting } from './greeting'
</script>

<template>
  <p>{{ getGreeting('Ada') }}</p>
</template>
```

```ts [greeting.ts]
export function getGreeting(name: string) {
  return `Hello ${name}`
}
```

:::

The component, and anything else the story imports, receives the mock. The same story shows the mock in the workbench and in `histoire test`. Factories can be async and can `await import()` other modules. See the full [example story](https://github.com/histoire-dev/histoire/blob/main/examples/vue3/src/components/VitestMocking.story.vue).

Every variant renders in its own sandbox document, and each test case gets an isolated story mount. Custom `#controls` content runs in a separate iframe with the same mock support, so it sees the mock too.

Reset call history in the story's own hooks, as shown in [Story tests](./testing.md#register-story-tests): `vi.clearAllMocks()` in `beforeEach`, `vi.restoreAllMocks()` in `afterEach`.

## Mock the network {#network}

`histoire/network` answers `fetch` requests with [msw](https://mswjs.io) request handlers, without a service worker. It works with any framework, since it only wraps the story document's `window.fetch`. Install `msw` first.

Set handlers for every story with `mockNetworkDefaults()` at the top level of your [setup file](../reference/config.md#setupfile):

```ts [histoire.setup.ts]
import { mockNetworkDefaults } from 'histoire/network'
import { http, HttpResponse } from 'msw'

mockNetworkDefaults(
  http.get('/api/session', () => HttpResponse.json({ user: { id: 1 } })),
)
```

Top level matters: handlers then also answer requests made while the app boots.

Override them for one variant with `mockNetwork()` from that variant's `setupApp` ([Vue](./vue3/app-setup.md#local-setup), [React](./react/stories.md#setup-providers), [Svelte](./svelte3/stories.md#setup-file)). Variant handlers win over defaults, and each call replaces the handlers of the previous one:

```vue [ItemList.story.vue]
<script setup lang="ts">
import { mockNetwork } from 'histoire/network'
import { http, HttpResponse } from 'msw'
import ItemList from './ItemList.vue'

function empty() {
  mockNetwork(http.get('/api/items', () => HttpResponse.json([])))
}

function failing() {
  mockNetwork(http.get('/api/items', () => new HttpResponse(null, { status: 500 })))
}
</script>

<template>
  <Story title="ItemList">
    <Variant title="Empty" :setup-app="empty">
      <ItemList />
    </Variant>
    <Variant title="Server error" :setup-app="failing">
      <ItemList />
    </Variant>
  </Story>
</template>
```

Mocked requests appear in the Events panel. In Nuxt, `$fetch` and `useFetch` go through the same `window.fetch`; see [Nuxt](./vue3/ecosystem.md#nuxt).

## Mock app-level providers {#providers}

Routers, stores, i18n and similar providers belong in your framework's setup file, so every story gets them without prop drilling:

- Vue: [App setup](./vue3/app-setup.md#examples) (Vue Router with a memory history, Pinia, wrappers).
- React: [Setup file and wrappers](./react/stories.md#setup-providers).
- Svelte: [Setup file](./svelte3/stories.md#setup-file).

Put a provider override in a story or variant `setupApp`, which runs after the global setup.

## Recipes {#recipes}

Fetch API data for every story: `mockNetworkDefaults()` in the setup file, as above.

An empty or failing response for one variant: `mockNetwork()` in that variant's `setupApp`, as above.

A module with side effects (analytics, a WebSocket client): `vi.mock` it in the story file and return stubs.

```ts [Button.story.ts]
vi.mock('./analytics', () => ({ track: vi.fn() }))
```

## Pitfalls {#pitfalls}

### Unmatched requests hit the network

A request no handler answers goes to the real network. Add a handler for it, or the story depends on a live backend again.

### `XMLHttpRequest` is not intercepted

Only `fetch` is mocked. Libraries built on `XMLHttpRequest` reach the network; configure them to use `fetch`.

### Replacing variant handlers

A second `mockNetwork()` call drops the handlers of the first. Pass every handler of the variant in one call.

### Fake timers in story tests

`vi.useFakeTimers()` and snapshot assertions report an error in story tests. Keep tests that need them in regular Vitest spec files. See [Story tests](./testing.md#register-story-tests).

### Mocking disabled

If Vitest's `@vitest/mocker` can't be resolved from your project, Histoire warns and `vi.mock` has no effect. Install the Vitest browser runtime as in [Story tests](./testing.md#install-vitest-browser-runtime).
