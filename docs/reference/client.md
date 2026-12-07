# Client API Reference

You can access various APIs meant to be used inside stories from the `histoire/client` module.

## `logEvent`

Logs an event in the `Events` sidepane.

```js
import { logEvent } from 'histoire/client'

logEvent('click', { some: 'data' })
```

## `isCollecting`

Returns `true` if the story is executing through the NodeJS server.

```js
import { isCollecting } from 'histoire/client'

if (!isCollecting()) {
  // do something only in the browser
}
```

## `isTesting`

Returns `true` while the story runs inside a browser test (`__HST_TEST__` is set).

```js
import { isTesting } from 'histoire/client'

if (isTesting()) {
  // disable animations or timers during tests
}
```

## `isDark`

Returns `true` if dark mode is enabled.

```js
import { isDark } from 'histoire/client'

if (isDark()) {
  // do something only in dark mode
}
```

## `toggleDark`

`toggleDark(value?: boolean): boolean`

Toggles dark mode. If `value` is provided, it will be used instead of toggling. Returns the new value.

```js
import { toggleDark } from 'histoire/client'

toggleDark(true)
```

## `onDarkChange` <Badge type="tip" text="1.0-beta.2+" />

`onDarkChange(listener: (dark: boolean) => void): () => void`

Calls `listener` with the current dark mode, then on every change. Returns a function that stops listening. Works with every framework.

```js
import { onDarkChange } from 'histoire/client'

const stop = onDarkChange((dark) => {
  myUiLibrary.setTheme(dark ? 'dark' : 'light')
})
```

In Vue setup functions, prefer [`onDarkChange` from the setup API](../guide/vue3/app-setup.md#dark-mode): it stops automatically.

## `onTest` <Badge type="tip" text="1.0-beta.2+" />

Registers story-scoped Vitest cases for the current variant.

```ts
import { onTest } from 'histoire/client'
import { describe, expect, it } from 'vitest'

onTest(({ canvas }) => {
  describe('my component', () => {
    it('renders', () => {
      expect(canvas.textContent).toContain('Hello')
    })
  })
})
```

Tests execute in browser runtime and support Vitest suites, modifiers, standard lifecycle hooks, `onTestFinished`, and `onTestFailed`. See [browser tests and runtime migration](../guide/testing.md).

## `useHostChannel`

`useHostChannel(name: string): HistoireStoryHostChannel`

Opens a named application channel between the story and an embedding host. Call it during framework initialization; the host must list `name` in `embed.channels`. The handle exposes `post(type, data)`, `on(type, listener)` and `getDroppedCount()`. See [application channels](./sdk.md#application-channels).

```js
import { useHostChannel } from 'histoire/client'

const channel = useHostChannel('app')
channel.on('theme', (data) => { /* ... */ })
channel.post('ready', { ok: true })
```

## `useHistoireGlobals` and `useHistoireGlobalsStore`

`useHistoireGlobals()` returns the reactive globals map supplied by the toolbar, session settings, visual profile or capture options (see [settings](./sdk.md#snapshots-and-settings)). `useHistoireGlobalsStore()` returns a `HistoireGlobalsStore` for Svelte templates (`$globals`) and vanilla code: `subscribe(listener)` calls `listener` with the current globals, then on every change, and returns an unsubscribe function.

```js
import { useHistoireGlobals, useHistoireGlobalsStore } from 'histoire/client'

const globals = useHistoireGlobals()
const stop = useHistoireGlobalsStore().subscribe((values) => { /* ... */ })
```

## `getControlsHost`

`getControlsHost(): HistoireControlsHost | undefined`

Returns the host adapter inside a custom controls sandbox, otherwise `undefined`. Pair it with the `HistoireControlsOverlay*` types exported from `histoire/client`.
