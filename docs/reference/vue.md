# Vue components reference <Badge type="tip" text="1.0-beta.2+" />

:::info See also
[Embedding guide](../guide/embedding.md#use-native-vue-panels) for composition examples and [Browser SDK](./sdk.md) for the session API these components consume.
:::

Vue components and composables come from `@histoire/vue`. Import `@histoire/vue/style.css` once. Host Vue is a peer dependency; imports are SSR-safe while mounting is client-only.

## Exports {#exports}

| Export | Purpose |
| --- | --- |
| `HistoireProvider` | Required explicit `session`; local theme, size, overlay and child ownership |
| `HistoireExplorer` | Shared composition with navigation/toolbar/preview/panels slots |
| `HistoireEmbed` | Captured story/variant composition; required `scope`, optional `panels`, `ready`/`error` events |
| `HistoirePreview` | Isolated single primary runtime |
| `HistoireStoryTree` | Catalog navigation |
| `HistoireSearch` | Metadata/docs target search |
| `HistoireToolbar` | Session settings and capability-gated dev actions |
| `HistoireControls` | Native generic controls plus isolated custom controls; `:presets="false"` hides the state toolbar (preset menu and reset) |
| `HistoireDocs` | Data-only sanitized docs; optional `anchor` and `storyLinkBehavior: 'select' \| 'open'` |
| `HistoireSource` | Explicit `mode: 'raw' \| 'dynamic'`, default raw |
| `HistoireEvents` | Session event history |
| `HistoireExtensionOutlet` | Renders available plugin contributions of one `kind`, with optional `context` and `filter` |
| `HistoireTests` | Explicit collection, preview/server run and cancellation actions |
| `useHistoireSession()` | Nearest explicit session |
| `useHistoireSnapshot()` | Read-only shallow ref of coherent snapshots |

## `HistoireProvider` {#histoireprovider}

`HistoireProvider` requires an explicit `session` and owns local theme, size, overlay and child resources. Unmounting it closes child resources and observers but retains the caller's session. It does not install a host router, Pinia, global FloatingVue configuration, or app plugins.

## `HistoireExplorer` {#histoireexplorer}

The visibility props `showNavigation`, `showSearch`, `showToolbar`, and `showPanels` default to true. A custom preview slot owns its chosen primary component.

## `HistoireEmbed` {#histoireembed}

Requires a connected provider session with an exact selected variant at mount. It captures the source and target identity, reuses the existing primary and panel components, measures positive canvas dimensions, and releases listeners, observers, and child mounts with provider ownership. The caller retains session disposal. Panels occupy 320px beside the canvas, or a bounded scrolling area below it under 760px. An invalid or removed captured target produces an error instead of adopting another story.

## `HistoireDocs` {#histoiredocs}

`storyLinkBehavior` defaults to `select`, preserving session navigation. `open` resolves known story links through the catalog and opens the full book in a new tab without changing session selection; local anchors keep their behavior, and `HistoireEmbed` uses `open`. The optional `routerMode` setting of the source configuration (`history` or `hash`, default `history`) sets the full-book link format without requiring a host router.

## `HistoireTests` {#histoiretests}

Independent embedded or native panels collect definitions explicitly. A nested provider with another session cannot inherit standalone test state.
