# Plugin API

A Histoire plugin is an object in the `plugins` array of your config. Node hooks run in the Histoire process; the optional `workbench` descriptor adds browser modules. Marketplace metadata is documented in the [marketplace manifest](./marketplace-manifest.md).

::: info See also
[Plugin development](../guide/plugins/development.md) and [Workbench plugins](../guide/plugins/workbench.md).
:::

```ts
import type { Plugin } from 'histoire'
```

## Node hooks

| Field | Signature | Description |
| --- | --- | --- |
| `name` | `string` | Plugin name, used in error messages. |
| `metadata` | `PluginMetadata` | Public details shown in settings: `displayName`, `description`, `icon` (offline icon name), `logoUrl` (HTTPS image), `docsUrl`, `repoUrl`. All optional. |
| `defaultConfig` | `(defaultConfig, mode, context?) => Partial<HistoireConfig> \| void` | Changes Histoire's default config; user config wins. Mutate or return a partial config (deep merged). |
| `config` | `(config, mode, context?) => Partial<HistoireConfig> \| void` | Changes the user config. Plugins added here are not resolved. |
| `configResolved` | `(config, context?) => void` | Reads the final config. |
| `onDev` | `(api: PluginApiDev, onCleanup) => void` | Runs with the dev server; register cleanup with `onCleanup`. `api.watcher` is chokidar. |
| `onBuild` | `(api: PluginApiBuild) => void` | Runs during `histoire build`: `changeViteConfig`, `onBuildEnd`, `onPreviewStory`, `outputDir` (static book directory). |
| `onPreview` | `() => void` | Runs when the static server starts. |
| `onDevEvent` | `(api: PluginApiDevEvent) => any` | Handles `event`/`payload` sent from the browser in dev (`context.devEvents.send` in workbench plugins); the return value is sent back. |
| `viteConfig` | `(config, context: PluginViteConfigContext) => ViteInlineConfig \| void` | Extends the Vite config before Vite resolves its own integrations. `context` has `mode`, `isServer` (Node story collector), `browserRuntime` (browser test runtime) and `collecting` (collection-only browser runtime). |
| `vitePlugins` | `(plugins) => void` | Mutates the Vite plugin list. |
| `supportPlugin` | `SupportPlugin` | Declares a story framework (Vue, Svelte, React, ...). |
| `commands` | `PluginCommand[]` | Commands in the dev search (`>`); `clientSetupFile` adds browser behavior. |
| `workbench` | `WorkbenchPluginDescriptor` | Workbench and frame modules, see below. |

`mode` is `'dev'` or `'build'`. `context` gives the project `root`, a `tempDir`, `onCleanup` and `claimDir(name)`, which returns `.histoire/<name>` while no other live run of the project uses it, otherwise `<tempDir>/<name>`; stable for the run.

Hook API objects share `root`, `getConfig()`, `getStories()`, `addStoryFile(file, options?)`, `removeStoryFile(file)`, `moduleLoader`, `pluginTempDir`, `log`/`warn`/`error`, `colors`, `path` and `fs`. `getContext()` returns the captured config context (`root`, `tempDir`, `onCleanup`, `claimDir`); `isActive()` tells whether the captured runtime still accepts writes and publication.

Use `api.addStoryFile(file, { excludeFromTests: true })` for reference stories that should stay browsable without running functional or visual tests. Histoire uses this option for generated Tailwind and Pinceau token stories. Visual testing plugins can check `excludeFromTests` in the `onPreviewStory` callback.

`PluginApiBuild` also exposes the registered `previewStoryCallbacks`, `changeViteConfigCallbacks` and `buildEndCallbacks` arrays alongside the `onPreviewStory`, `changeViteConfig` and `onBuildEnd` registration helpers.

Config changes restart `histoire dev`; see [Development server](../guide/config.md#development-server). Workbench `client` and `frame` entries use Vite HMR instead.

## `workbench` descriptor

```ts
interface WorkbenchPluginDescriptor {
  id: string // [a-z][a-z0-9-]*, at most 64 characters, not "builtin"
  apiVersion: 1
  client?: string // module default-exporting defineWorkbenchPlugin(...)
  frame?: string // module default-exporting defineFramePlugin(...)
  options?: HistoireJsonValue // the only data reaching the browser
  devOnly?: boolean // leave both entries out of static builds
}
```

Entries are bare specifiers or absolute paths resolved from the project root. Validation and resolution happen at startup.

## `@histoire/plugin-kit` entries

| Entry | Exports |
| --- | --- |
| `@histoire/plugin-kit` | `defineWorkbenchPlugin`, `PLUGIN_API_VERSION`, `PluginDefinitionError`, all types; host helpers for embedders (`createExtensionHost`, `createSessionContext`, `createSessionFrameService`, `lazyWorkbenchPlugins`, `createPluginShortcutBindings`, `findPluginShortcutConflict`, `WORKBENCH_COMPONENTS_KEY`, `renderPlainWorkbenchState`, ...). No framework, DOM or Node import. |
| `@histoire/plugin-kit/frame` | `defineFramePlugin` and frame types. |
| `@histoire/plugin-kit/vue` | `defineWorkbenchComponent`, `useWorkbenchContext`, `useViewHost`; state and pane components `WorkbenchEmptyState`, `WorkbenchLoadingState`, `WorkbenchErrorState`, `WorkbenchPaneHeader`, `WorkbenchPaneToolbar`, `WorkbenchPaneList`. |
| `@histoire/plugin-kit/vue/mount` | `vueView` (isolated Vue app as a DOM view). |
| `@histoire/plugin-kit/react` | `reactView`. |
| `@histoire/plugin-kit/svelte4` | `svelte4View`. |
| `@histoire/plugin-kit/svelte5` | `svelte5View`. |

`vue`, `react`, `react-dom` and `svelte` are optional peer dependencies.

## `defineWorkbenchPlugin`

```ts
declare function defineWorkbenchPlugin(definition: {
  id: string // equals the descriptor id
  apiVersion: 1
  setup: (api: WorkbenchPluginApi) => void | Disposer | Promise<void | Disposer>
}): WorkbenchPluginDefinition
```

### `WorkbenchPluginApi`

| Member | Description |
| --- | --- |
| `id` | Plugin id. |
| `options` | Descriptor `options`. |
| `context` | Root `WorkbenchContext`; its subscriptions are released with the plugin. |
| `preferences` | `get(key, fallback)`, `set(key, value)`, `subscribe(key, listener)`; JSON values. |
| `signal` | Aborted when the plugin is disposed. |
| `contribute(contribution)` | Generic registration (`{ kind, ... }`); the helpers below are typed sugar. |
| `inspector.addTab`, `inspector.addSection` | Inspector contributions. |
| `toolbar.addItem` | Toolbar item. |
| `commands.add`, `shortcuts.add` | Command search entry, key binding. |
| `menus.addFrameAction`, `menus.addContextAction` | Frame menu entry, workbench context menu entry. |
| `canvas.addOverlay`, `canvas.addFrameOverlay`, `canvas.addFrameBadge`, `canvas.addTool`, `canvas.addView` | Canvas contributions. |
| `shell.addPane`, `settings.addSection`, `home.addSection` | Shell contributions. |
| `frames.list()`, `frames.open(frame)`, `frames.window(frame)`, `frames.subscribe(listener)` | Frames running this plugin's frame module; channel to one actor; same-origin `{ window, origin, documentId }` of an attached frame, or `undefined`; attach/detach notification. |
| `reportError(error)` | Records a diagnostic attributed to the plugin. |
| `invalidate()` | Plugin-internal state read by `badge`, `pressed` or `available` changed: surfaces re-read those callbacks now. No-op after disposal. |

Every helper returns a `Disposer`.

### Contribution fields

All contributions: `id`, `order?`, `available?(context)`, `devOnly?`. View-bearing ones take a view: `{ component }` or `{ mount }`.

| Kind | Fields |
| --- | --- |
| `inspector.tab` | `label`, `icon`, view, `badge?(context)`, `primaryCommand?` (local or same-plugin qualified command id) |
| `inspector.section` | `tab` (`builtin:props`, `builtin:docs`, `builtin:events`, `builtin:tests`, `footer` or a qualified plugin tab), `position` (`before`, `after`), view |
| `toolbar.item` | `group`, `label`, `icon`, `type`: `action` (`run`), `toggle` (`pressed`, `run`), `popover` (view), `custom` (view); `command?` (qualified command id whose bound shortcut is shown as the hint; not on `custom`) |
| `command` | `label`, `icon`, `searchText?`, `run` |
| `shortcut` | `command` (qualified id), `keys` (`mod+k`, `alt+shift+b`, ...), `scope` (`global`, `canvas`, `frame`, `comment`); a binding overlapping a built-in or an earlier binding of the same scope, or naming a scope the host lacks, is skipped with a `report` diagnostic |
| `frame-menu.item` | `label`, `icon`, `group?`, `run`, `children?` (`id`, `label`, `icon`, `group?`, `run`) |
| `context-menu.item` | `targets`, `label`, `icon?`, `run` |
| `canvas.overlay` | `space` (`viewport`, `canvas`), `interactive?`, view |
| `canvas.frame-overlay` | `interactive?`, view |
| `canvas.frame-badge` | `badge(context)` returning `string`, `number`, `{ text, tone?, label? }` or `null`/`undefined`/`''` to hide; `tone` is `neutral`, `accent`, `warning` or `danger`. Shown in the frame header; re-read on `api.invalidate()` |
| `canvas.tool` | `label`, `icon`, `cursor?`, `shortcut?`, `onPointerDown?`, `onPointerMove?`, `onPointerUp?`, `onCancel?`, `onDeactivate?` (tool switched away, removed or viewport disposed) |
| `canvas.view` | `label`, `icon`, view (`CanvasViewContext`), `layout?(zoom)`, `toolbar?` |
| `shell.pane` | `label`, `icon`, view, `badge?(context)`, `primaryCommand?` (local or same-plugin qualified command id), `header?` (`false` when the view renders its own `WorkbenchPaneHeader`) |
| `settings.section` | `label`, `icon`, view |
| `home.section` | `column` (`primary`, `secondary`), `title`, view |

`icon` is a bundled Carbon glyph name (`plug`, `chat`, `compare`, `list-checked`, ...); unknown names render `plug`. Actions are `run(context, { signal })`.

For `shell.pane` and `inspector.tab`, the host normalizes `primaryCommand` to a qualified id and rejects malformed or cross-plugin ids during registration. The command may register later. The marketplace tour offers an action only when that same plugin's command is registered and available in the current workbench context; execution uses the host command runner. Toolbar items keep their existing `command` relation. Neither labels nor marketplace metadata grant command availability.

### Views

```ts
type ViewMount<C> = (container: HTMLElement, context: C, host: ViewHost) =>
  void | ViewHandle<C> | Promise<void | ViewHandle<C>>

interface ViewHost {
  signal: AbortSignal // aborted when the view retires
  overlayRoot: HTMLElement // popovers and menus, inside the theme scope
  reportError: (error: unknown) => void
  // host state component into a view-owned element; null clears it
  renderState: (container: HTMLElement, state: WorkbenchState | null) => void
}

type WorkbenchState =
  | { kind: 'empty', icon: string, title: string, detail?: string }
  | { kind: 'loading', title: string, detail?: string }
  | { kind: 'error', title: string, icon?: string, detail?: string }

interface ViewHandle<C> {
  update?: (context: C) => void // new snapshot, no remount
  dispose?: () => void | Promise<void>
}
```

Workbench Vue components receive the context as their `context` prop. Adapter components (`reactView`, `svelte4View`, `svelte5View`, `vueView`) receive `{ context, host }`.

The `/vue` state and pane components render the implementation the host provides under `WORKBENCH_COMPONENTS_KEY` (a partial `WorkbenchComponents` map keyed by component name), else plain accessible markup. Hosts mounting DOM views pass their renderer as `host.mount(id, element, context, { renderState })`; the default is `renderPlainWorkbenchState`.

### Contexts

```ts
interface WorkbenchContext {
  capabilities: ReadonlySet<'catalog' | 'navigation' | 'devEvents' | 'tests' | 'canvas' | 'frames' | 'preferences'>
  source: { mode: 'dev' | 'static' | 'remote' }
  catalog: {
    list: () => Promise<readonly HistoireCatalogStory[]>
    getStory: (storyId: string) => Promise<HistoireCatalogStory>
    search: (query: string) => Promise<readonly HistoireSearchResult[]>
  }
  selection: { target: HistoireTarget | null }
  navigation: {
    selectStory: (input: HistoireSelectionInput) => Promise<void>
    openInspectorTab: (tabId: string) => void
    openPane: (paneId: string) => void
    openSettings: (sectionId?: string) => void
    openCanvasView: (viewId: string) => void
  }
  devEvents?: { send: (event: string, payload?: HistoireJsonValue) => Promise<unknown> }
  tests?: {
    entries: () => ReadonlyArray<{ target: HistoireTarget, summary: HistoireTestRunSummary | null, running: boolean, stale: boolean, error: string | null }>
    readonly running: boolean
    readonly canRun: boolean
    readonly progress: { phase: 'queued' | 'collect' | 'run', completed: number, total: number } | null
    readonly error: string | null
    runAll: () => Promise<void>
    run: (target: HistoireTarget) => Promise<void>
    subscribe: (listener: () => void) => Disposer
  }
  subscribe: (listener: () => void) => Disposer
}

interface FrameScopedContext extends WorkbenchContext {
  frame: { key: string, target: HistoireTarget }
  runtime: {
    getSnapshot: () => HistoireSnapshot
    subscribe: (listener: (snapshot: HistoireSnapshot) => void) => Disposer
  }
  // Live inspection of exactly this frame; absent when the host's frame session has none
  inspection?: FrameInspection
}

// Frame header badges: any laid-out frame, live or not
interface FrameHeaderContext extends WorkbenchContext {
  frame: { key: string, target: HistoireTarget }
}

interface CanvasScopedContext extends WorkbenchContext {
  canvas: {
    zoom: number
    pan: { x: number, y: number }
    viewport: HistoireRect
    toCanvas: (point: CanvasPoint) => CanvasPoint
    toViewport: (point: CanvasPoint) => CanvasPoint
    frameToViewport: (frameKey: string, point: CanvasPoint) => CanvasPoint | null
    frames: () => Array<{ frame: FrameRef, rect: HistoireRect }>
    // Context of a live frame of this canvas (a tool acts on the frame under the pointer); `null` without a live session
    frameContext?: (frameKey: string) => FrameScopedContext | null
    acquireFrame: (target: HistoireTarget, options: { container: HTMLElement, rect?: HistoireRect, queue?: boolean, signal?: AbortSignal }) => Promise<FrameLease>
    subscribe: (listener: () => void) => Disposer
  }
}

// Context of custom canvas views
interface CanvasViewContext extends CanvasScopedContext {
  canvas: CanvasScopedContext['canvas'] & {
    // `layout` changed: re-read once after the current update (coalesced), apply the zoom policy
    requestLayout: () => void
  }
}

interface FrameLease {
  frame: FrameRef
  ready: Promise<void>
  release: () => void
}
```

`acquireFrame` rejects with a `FrameLeaseError` whose `reason` is `budget`, `released` or `unavailable`.

### Frame inspection

`FrameScopedContext.inspection` is the public `inspect` surface of one frame with its target, expected document owner and lifetime already bound, so a call can never read another frame, a replaced document or a retired frame. It exists when the host's frame session supports inspection; whether the project (`inspection` setting) and the frame's runtime allow an operation is `inspection.granted(capability)`. Tools reach the frame under the pointer through `context.canvas.frameContext(event.frame.key)`.

```ts
interface FrameInspection {
  // Aborts when the frame's context retires (selection or source change, frame removed)
  readonly signal: AbortSignal
  // Document currently inspected; `undefined` without a ready document of the current source and selection.
  // Compare with a result's `owner` using `sameInspectionOwner` from `@histoire/protocol`
  readonly owner: HistoireInspectionOwner | undefined
  // Source grants it and this frame's runtime supports it, right now
  granted: (capability: 'variant' | 'dom' | 'components' | 'componentDetails' | 'accessibilityAudit' | 'highlight' | 'componentHighlight' | 'pick' | 'highlightLease' | 'diagnostics') => boolean
  variant: (options?: { signal?: AbortSignal }) => Promise<HistoireVariantInspection>
  dom: (options?: { selector?: string, maxNodes?: number, maxDepth?: number, signal?: AbortSignal }) => Promise<HistoireDomInspection>
  components: (options?: { rootId?: string, maxNodes?: number, maxDepth?: number, signal?: AbortSignal }) => Promise<HistoireComponentTreeInspection>
  component: (options: { componentId: string, signal?: AbortSignal }) => Promise<HistoireComponentInspection>
  accessibility: (options?: { selector?: string, signal?: AbortSignal }) => Promise<HistoireAccessibilityInspection>
  // Point in the frame document's CSS pixels
  pick: (options: { x: number, y: number, signal?: AbortSignal }) => Promise<HistoireInspectionPick>
  highlightLease: (options: ({ selector: string } | { componentId: string }) & { durationMs?: number, signal?: AbortSignal }) => Promise<HistoireHighlightLease>
  // Reaches the document that drew the lease even after the frame retired
  clearHighlight: (lease: HistoireHighlightLease, options?: { signal?: AbortSignal }) => Promise<void>
}
```

Calls reject with `RUNTIME_CHANGED` when the frame has no ready document or its context retired, and with `CAPABILITY_UNAVAILABLE` when `granted()` is false. Re-read `granted()` and `owner` after `context.runtime` notifications and, for source grants, `context.catalog.subscribe` notifications. These are the same operations as [SDK live inspection](./sdk.md#live-inspection); the handle never exposes the session.

Custom view content (the host-marked `data-histoire-canvas-view` root) owns primary presses with the Select tool; the Pan tool, Space and the middle button pan. A press whose target element itself has `data-histoire-canvas-pan` acts like a press on empty canvas.

### Preferences storage

```ts
interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
  // optional: changes made outside this host (another tab); null = storage cleared
  subscribe?: (listener: (key: string | null) => void) => Disposer
}
```

Pass it as `services.storage` of `createExtensionHost`. With `subscribe`, outside changes to the host's plugin keys reach `api.preferences.subscribe` listeners and refresh badges and toggles; removed or unparseable values only refresh surfaces. The standalone workbench wraps `localStorage` with `storage` events.

### Hosts

| Surface | Standalone workbench | `@histoire/vue` native host |
| --- | --- | --- |
| Toolbar groups | Every `ToolbarGroup` | `viewport`, `background`, `ui` after their built-ins; others and `plugins` trail |
| Shortcut scopes | `global`, `canvas`, `frame`, `comment` | `global`, `canvas`, `frame`; `comment` bindings are rejected with a diagnostic |
| Toolbar hints | Action, toggle and popover items with `command` | None |

Hosts without a shortcut registry use `createPluginShortcutBindings(host, scopes)`: it validates each committed binding once, reports rejections once per host and `match(event, scopes)` returns the bound shortcut to run.

## `defineFramePlugin`

```ts
declare function defineFramePlugin(definition: {
  id: string // equals the descriptor id
  apiVersion: 1
  attach: (frame: FramePluginContext) => void | Disposer | Promise<void | Disposer>
}): FramePluginDefinition

interface FramePluginContext {
  actorId: string // one rendered mount
  documentId: string
  target: HistoireTarget
  element: HTMLElement // rendered variant root
  signal: AbortSignal // aborted at detach
  state: { value: Readonly<Record<string, unknown>>, subscribe: (listener: () => void) => Disposer }
  options: HistoireJsonValue | undefined
  channel: PluginChannel
  onCleanup: (callback: () => void) => void
}
```

## `PluginChannel`

```ts
interface PluginChannel {
  post: (type: string, data: HistoireJsonValue) => Promise<void>
  on: (type: string, listener: (data, message: PluginChannelMessage) => void) => Disposer
  getDroppedCount: () => number
}

interface PluginChannelMessage {
  pluginId: string
  actorId: string
  target: HistoireTarget
  type: string
  data: HistoireJsonValue
}
```

64 KiB per message, 50 messages per second per direction; types starting with `histoire:` are reserved. `api.frames.list()` returns `{ key, target, actorId }` refs; `api.frames.open(ref)` binds to that actor, or to the current actor of a plain frame ref.

## Diagnostics

`PluginDiagnostic` is `{ pluginId, contributionId?, phase, error }` with `phase` one of `load`, `setup`, `register`, `mount`, `update`, `run`, `dispose`, `callback`, `report`. See [Diagnostics](../guide/plugins/workbench.md#diagnostics) for what each one means to users.
