# Embed Histoire <Badge type="tip" text="1.0-beta.2+" />

Use `@histoire/sdk` to mount a complete explorer or independent iframe surfaces. Vue hosts can use `@histoire/vue` to compose native panels around isolated story runtimes. Both connect to a running Histoire dev server or a deployed static book.

To give an authenticated MCP agent access to an already mounted variant and its unsaved state, follow the [Devframe live-inspection guide](./devframe.md).

![The embed dialog with iframe, JavaScript and Vue formats](/blog/since-beta-1/embed-dialog.png)

## Enable book embedding

Embedding is disabled by default. Configure additional parent origins explicitly:

```ts
import { defineConfig } from 'histoire'

export default defineConfig({
  embed: {
    enabled: true,
    allowedOrigins: ['https://app.example.com'],
  },
  vite: { base: '/stories/' },
})
```

The book's own origin is always allowed when embedding is enabled. Additional entries must be exact HTTP(S) origins, including non-default ports. Paths, trailing slashes, credentials, wildcards, and opaque origins are rejected.

Dev and static books expose `__embed.html` and versioned `histoire-embed.json` under their configured base. Keep the complete built output together. Existing `index.html`, `__sandbox.html`, and `histoire.json` remain available.

## Embed selected variant or story

Right-click a variant row or canvas frame and choose **Embed this variant**. For a whole story, right-click its row and choose **Embed this story**. The canvas toolbar's **Embed** menu offers both actions for the current selection.

Choose **Iframe**, **JavaScript**, or **Vue**, then select any of **Controls**, **Docs**, **Source**, and **Events**. **Controls** starts enabled. **Docs** and **Source** require content, and Source displays the raw story source. Clear every panel to show only the canvas. Width stays at `100%` and height starts at `600px`. Set a positive height and then choose **Copy** or **Open embed**. Opening the dialog for a new target resets these choices.

Embedding from a tree row or frame uses that target without changing your selection. Variant embeds render one variant. Story embeds start at the first authored variant and add a picker for that story. Both use a single canvas.

Embeds start from authored state and project settings, independent of current edits, viewport presets, zoom, or pan. A Matrix cell embeds its underlying variant without the cell overrides. This flow requires a renderable story.

When `embed.enabled` is false, the dialog shows configuration guidance instead of snippets. Configured allowed parents appear in the enabled dialog; deployment headers still require [static hosting setup](#origins-and-deployment-headers).

### Direct iframe URL

Direct documents start themselves without a parent SDK:

```html
<iframe
  src="https://books.example.com/stories/__embed.html?view=embed&amp;storyId=buttons&amp;variantId=primary&amp;panels=controls"
  title="Primary button"
  loading="lazy"
  style="width:100%;height:600px;border:0"
></iframe>
```

`storyId` identifies the exact story. An absent `variantId` selects story scope; a present `variantId` must identify an exact nonempty variant. IDs are URL-encoded without splitting or inferring identity. `panels` lists `controls,docs,source,events` in canonical order. `panels=` enables none; omission defaults to Controls. Unsupported panel values, empty IDs, missing or ambiguous targets fail instead of opening another story. Generated URLs use the book base, excluding workbench route, query, and hash.

Direct documents contain no credentials, serialized state, or runtime identity. Their framing policy comes from response headers, not query hints or referrer. Removing the iframe closes its app and owned session.

### JavaScript SDK format

Use a host module bundler or import map resolving `@histoire/sdk`. Give its container the selected dimensions:

```html
<div id="histoire-embed" style="width:100%;height:600px"></div>
```

```ts
import { createHistoireSession } from '@histoire/sdk'

const session = createHistoireSession({ url: 'https://books.example.com/stories/' })
await session.connect()
await session.selection.select({ storyId: 'buttons', variantId: 'primary' })
const embed = session.mount(document.querySelector<HTMLElement>('#histoire-embed')!, {
  surface: 'explorer',
  presentation: { type: 'embed', scope: 'variant', panels: ['controls'] },
})
await embed.ready

// When removing this view, including after a failed mount:
try {
  await embed.unmount()
}
finally {
  await session.dispose()
}
```

For story scope, omit `variantId` from selection and use `scope: 'story'`. Presentation is supported only on `explorer`; ordinary explorer mounts keep their existing behavior. SDK documents retain authenticated parent handshake. Presentation hints grant no extra commands or origin permissions.

### Vue SDK format

The dialog produces a complete SFC importing `createHistoireSession`, `HistoireProvider`, `HistoireEmbed`, and `@histoire/vue/style.css`. Connect and select during `onMounted`; render the provider and composition only after selection succeeds:

```vue
<HistoireProvider v-if="ready" :session="session" style="width:100%;height:600px">
  <HistoireEmbed scope="story" :panels="['controls']" @error="reportError" />
</HistoireProvider>
```

Keep an active-lifetime guard around asynchronous startup, show connection errors, and dispose the session in `onBeforeUnmount`, even if connection or selection is pending. Provider owns child mounts and observers; session disposal remains caller responsibility. Scoped composition measures its actual canvas area for runtime dimensions. Panels sit beside the canvas on desktop and below it under 760px, with independent scrolling.

### Padding

Embedded variants keep the story's `layout.padding`, or [`ui.framePadding`](../reference/config.md#ui-framepadding) when the story sets none, as plain space around the variant. Embeds draw no aligners. Override it for one embed, including with `0`:

- Direct iframe URL: add `padding`, in CSS pixels, such as `&amp;padding=0`.
- JavaScript SDK: pass `padding` to `session.mount()` with `surface: 'preview'` or an explorer `presentation`. Other surfaces reject it.
- Vue SDK: set the `padding` prop on `HistoireEmbed` or `HistoirePreview`.

Padding accepts finite values from `0` to `1024`.

Known story links in embedded Docs open the full book in a new tab, leaving embedded selection unchanged. Local document anchors stay local. Scoped UI excludes full-book navigation, tests, editor actions, and grid/list/matrix controls.

## Mount an iframe explorer

Install `@histoire/sdk` in the host. Supply an absolute book base URL; the SDK appends a missing trailing `/`:

```ts
import { createHistoireSession } from '@histoire/sdk'

const session = createHistoireSession({
  url: 'https://books.example.com/stories/',
})

await session.connect()
const stories = await session.catalog.list()
if (stories[0]) await session.selection.select({ storyId: stories[0].id })

const explorer = session.mount(document.querySelector<HTMLElement>('#book')!, {
  surface: 'explorer',
})
await explorer.ready

// When the host removes this view:
await explorer.unmount()
await session.dispose()
```

Give the container enough width and height for the toolbar, navigation, panels, and canvas. For smaller native hosts, use `showNavigation`, `showToolbar`, and `showPanels` to leave measurable canvas space. The story runtime needs a nonzero canvas height to become ready.

Call `connect()` and mount surfaces in the client lifecycle. Package imports and session construction are safe without browser globals. Await the mount handle's `ready` promise to wait for the surface.

When a primary surface is already mounted and you select a variant, `selection.select()` waits for that variant's runtime. Before using a replacement iframe's DOM or geometry, observe its current `runtimeId` and `runtime.status === 'ready'`. Operations targeting the retired document reject.

## Compose independent surfaces

All surfaces share one session's selection, settings, state mirror, and event history:

```ts
const preview = session.mount(previewContainer, { surface: 'preview' })
const tree = session.mount(treeContainer, { surface: 'tree' })
const controls = session.mount(controlsContainer, { surface: 'controls' })
const docs = session.mount(docsContainer, { surface: 'docs' })
await Promise.all([preview.ready, tree.ready, controls.ready, docs.ready])

await session.settings.update({
  responsiveWidth: 720,
  responsiveHeight: 560,
  colorScheme: 'dark',
  textDirection: 'rtl',
  globals: { accent: 'violet', density: 'compact' },
})
await session.state.patch({ label: 'Updated' })
```

Supported names are `explorer`, `preview`, `tree`, `search`, `toolbar`, `controls`, `docs`, `source`, `events`, and `tests`. Inspect `session.getSnapshot().capabilities` before presenting an operation.

### Select dropdowns in controls

A `controls` surface is self-contained: it renders the presets row, the detected props and your story's custom controls, and it draws the dropdowns of custom `HstSelect` controls inside its own frame. Nothing else is needed on the host page.

Inside `HistoireProvider`, the Vue `HistoireControls` component renders the generic editors itself and the custom-controls frame only holds your story's own controls. Their dropdowns are then drawn by the provider, so they can extend past the frame and over the rest of your page. Use it when the controls sit in a narrow panel next to other content.

Hide the state toolbar (preset menu and reset) with `session.mount(container, { surface: 'controls', presets: false })`, or `:presets="false"` on `HistoireControls`. The custom-controls frame renders the markup of your story's `#controls` slot as written, so wrapping the controls in a CSS grid or flex row there gives a horizontal layout. The homepage headline controls do both.

The "Write it in your framework" section of the homepage is a live example: its canvas and controls are `HistoirePreview` and `HistoireControls` inside a `HistoireProvider`.

Mount one primary story surface per session, including the canvas inside an explorer. A second primary fails with `RUNTIME_IN_USE`. Await the first handle's `unmount()` before replacing it. Use separate sessions for independent books, selections, or themes.

Read the catalog, search results, docs, and raw source without mounting a story. State operations, custom controls, generated source, and tests in `preview` mode need a ready primary runtime. Mount one explicitly for headless use.

```ts
await session.settings.update({ responsiveWidth: 720, responsiveHeight: 560 })
const hidden = session.createHiddenPreview()
await hidden.ready
const state = await session.state.get()
await hidden.unmount()
```

A hidden runtime retains measurable dimensions and reserves the same primary slot. Data-only panels do not create them automatically.

## Use native Vue panels

Install `@histoire/sdk`, `@histoire/vue`, and host Vue 3.5. Import the stylesheet once. No Histoire Vite aliases, host router, Pinia installation, or global FloatingVue setup is required.

```vue
<script setup lang="ts">
import { createHistoireSession } from '@histoire/sdk'
import {
  HistoireControls,
  HistoireDocs,
  HistoirePreview,
  HistoireProvider,
  HistoireStoryTree,
} from '@histoire/vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import '@histoire/vue/style.css'

const session = createHistoireSession({ url: 'https://books.example.com/stories/' })
const ready = ref(false)
const error = ref<unknown>()

onMounted(async () => {
  try {
    await session.connect()
    const [story] = await session.catalog.list()
    if (story) await session.selection.select({ storyId: story.id })
    ready.value = true
  }
  catch (failure) { error.value = failure }
})
onBeforeUnmount(() => {
  void session.dispose().catch(failure => error.value = failure)
})
</script>

<template>
  <HistoireProvider v-if="ready" :session="session" class="book">
    <div class="parts">
      <HistoireStoryTree />
      <HistoirePreview />
      <aside><HistoireControls /><HistoireDocs /></aside>
    </div>
  </HistoireProvider>
  <p v-else-if="error" role="alert">
    {{ String(error) }}
  </p>
</template>

<style scoped>
.book { width: 100%; height: 640px; }
.parts { display: grid; grid-template-columns: 200px 1fr 280px; width: 100%; min-height: 0; }
aside { min-width: 0; overflow: auto; }
</style>
```

Children consume the nearest explicit session. A provider owns child mounts, overlays, and observers; it does not dispose a caller-owned session. A host that owns the session must dispose it. `useHistoireSession()` and `useHistoireSnapshot()` work inside the provider. Use `@histoire/controls/vue` and `@histoire/controls/vue/style.css` when importing controls directly with host Vue.

Native docs normalize links/assets against the source base, then apply an HTML-only sanitizer. Remote scripts, event attributes, styles, and embedded frames are removed. Native content never imports host-side story modules. Raw and dynamic source are explicit modes; unavailable dynamic source does not silently become raw source.

Panel part classes, source-action visibility, and passive extension views are documented in [Native panel styling](../reference/panel-styling.md).

## State, globals, and tests

The story runtime owns canonical state. `state.get()` exposes a cleaned mirror; `state.patch()` merges serializable edits without replacing runtime callbacks, instances, or omitted values. `state.reset()` restores the initial runtime snapshot. Use structured `{ storyId, variantId }` targets, including IDs containing `:`; never split or concatenate them to infer identity.

Globals are per-session scalar values. Vue/Nuxt stories read them reactively through `useHistoireGlobals()` from `histoire/client`; Svelte/vanilla stories can subscribe through `useHistoireGlobalsStore()`. All variants of a session share its globals.

```ts
const abort = new AbortController()
const summary = await session.tests.run({ mode: 'preview', signal: abort.signal })
console.log(summary.passed, summary.failed)
```

Use `mode: 'preview'` to run tests in the ready story runtime. Use `mode: 'server'` to queue tests on a development server. Failed assertions return a completed summary. Unavailable engines, dependency or collection failures, cancellation, and transport failures return typed errors. Rerun explicitly after a failed operation. If you cancel a run in `preview` mode, unmount and remount the primary runtime before running again.

Embedded persistence is off by default. `persistenceKey` opts into source-scoped host settings storage; state and event history are not persisted. Denied storage retains in-memory behavior. Embedded sessions leave host URL, title, router, and document theme under host control.

## Exchange application messages

Opt into each channel in the book configuration:

```ts
import { defineConfig } from 'histoire'

export default defineConfig({
  embed: {
    enabled: true,
    allowedOrigins: ['https://app.example.com'],
    channels: ['preview-bridge'],
  },
})
```

Capture the story handle during Vue setup, Svelte initialization, or vanilla mount initialization. Later callbacks keep that exact variant identity:

```ts
import { useHostChannel } from 'histoire/client'

const channel = useHostChannel('preview-bridge')
const stop = channel.on('ping', (data) => {
  void channel.post('pong', data).catch(console.error)
})
// Call stop() when this listener is no longer needed.
```

Connect and mount the primary story surface, wait for it to be ready, then open the same channel name on the host.

```ts
const channel = session.channels.open('preview-bridge')
const stop = channel.subscribe((message) => {
  console.log(message.target, message.type, message.data)
})
await channel.post('ping', { requestId: 'check-1' })
stop()
```

Channels relay bounded JSON application data. They share a 50-message-per-second budget per runtime and direction, with a 64 KiB application-message limit. Host posts target the selected variant; replies retain their originating variant. Runtime replacement retires handles and listeners, so open and subscribe again explicitly. No automatic replay occurs. See [channel reference](../reference/sdk.md#application-channels) for errors, dormant collection behavior, and dropped counters.

## Standalone command compatibility

Standalone also preserves automatic test-definition collection after its selected primary becomes ready, including collected-count badge and skipped definitions. It shares one controller with the tests panel. Collection never runs test bodies, mounts a story, switches engine, or retries a failed collection. Embedded/native consumers retain explicit collection.

Standalone Histoire uses the same session implementation and retains configured `clientAction` commands. Each action receives its own mutable serializable projection of `currentVariant.state`, also exposed through the selected variant in `currentStory`. After the action completes, only edited leaves and arrays are patched into the captured runtime. Other live edits remain intact.

Runtime callbacks and instance methods are unavailable in host command context. Editing serializable instance fields still updates the canonical instance. Object property deletion rejects with `INVALID_ARGUMENT` because `state.patch()` cannot express deletion; array mutation remains supported. `showIf` and `getParams` receive read-only mirrors. Navigation, disconnect or closure rejects pending actions and prevents late edits reaching another runtime. No arbitrary runtime command tunnel is exposed.

## Origins and deployment headers

The SDK connects through an exact-origin handshake and dedicated `MessagePort`; the host does not need CORS fetch access to the book's catalog/content. Each surface has its own mount identity and port. Book wrappers keep same-origin communication with their story sandboxes.

The book origin is one trust domain. Host-side validators constrain every inbound command/result/event; a book is not a security sandbox for project code. Run untrusted projects in a separate process/container and serve them on a separate origin. Histoire does not provide authentication infrastructure or carry host credentials in embed URLs.

Histoire dev/Node servers send `Content-Security-Policy: frame-ancestors 'self' <allowed origins>` on embedded documents. Configure an equivalent response header on a static host, including `index.html`, `__embed.html`, and `__sandbox.html`:

```text
Content-Security-Policy: frame-ancestors 'self' https://app.example.com
```

Preserve other CSP directives. Configure the embedding host's `frame-src` to permit the book origin. A CSP `<meta>` tag cannot supply `frame-ancestors`, which requires a response header ([CSP specification](https://www.w3.org/TR/CSP3/#directive-frame-ancestors)).

A deployed static book can replace its baked additional allowlist with same-base `histoire-embed-origins.json`:

```json
{ "version": 1, "allowedOrigins": ["https://staging.example.com"] }
```

Serve that file with `Cache-Control: no-store` and update the static framing header to the same effective list. Node deployment reads comma-separated `HISTOIRE_EMBED_ORIGINS` at startup. A present invalid/unreadable override fails closed to book origin only; an absent override retains the baked list.

Cross-origin editor actions and dev server tests require additional `embed.allowOpenInEditor` and `embed.allowServerTests` opt-ins. Both default to false. Allowlisting an origin alone does not enable those actions.

After reload, navigation, or restart, affected pending work rejects and retained data becomes stale. Call `session.connect()` explicitly to reconnect, then issue intended edits/runs yourself. Disposing a session rejects pending operations and closes owned frames, ports, and observers.

See [browser/Vue SDK reference](../reference/sdk.md), [Node SDK reference](../reference/node-sdk.md), and [Node deployment](./deploy-node.md).
