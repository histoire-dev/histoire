# Browser SDK reference <Badge type="tip" text="1.0-beta.2+" />

:::info See also
[Embedding guide](../guide/embedding.md) for source configuration and deployment, [Vue components](./vue.md) for `@histoire/vue`, and [Node SDK](./node-sdk.md) for server-side use.
:::

Public browser imports come from `@histoire/sdk`. `@histoire/protocol` owns portable DTOs and typed errors. `/internal` adapter entries are unsupported for external source or story loaders.

## `createHistoireSession(options)` {#createhistoiresession}

```ts
import { createHistoireSession, HistoireSdkError } from '@histoire/sdk'

const session = createHistoireSession({
  url: 'https://books.example.com/stories/',
  persistenceKey: 'workspace-playground', // optional; settings only
})
await session.connect()
```

`url` is an absolute HTTP(S) book base without credentials, query, or hash. A missing trailing `/` is appended. Construction accesses no DOM; `connect()` explicitly acquires the source bridge. Persistence is disabled unless `persistenceKey` is supplied. Its namespace includes the normalized source URL and the caller key, and storage failures retain in-memory settings.

## Session operations {#session-operations}

| Operation | Result and runtime requirement |
| --- | --- |
| `connect()` | `Promise<void>`; explicitly connects or reconnects source |
| `getSnapshot()` | Stable read-only `HistoireSnapshot` |
| `subscribe(listener)` | Receives future coherent snapshots; returns unsubscribe |
| `catalog.list()` | Completed portable story list; no story mounting |
| `catalog.getStory(storyId)` | Exact unambiguous catalog record |
| `catalog.search(query)` | Ranked metadata/docs targets; no host router locations |
| `selection.select({ storyId, variantId? })` | Changes session target; waits for replacement runtime when mounted |
| `state.get()` | Cleaned canonical `HistoireStateSnapshot`; ready primary required |
| `state.patch(patch)` | Merges serializable edits into owning runtime; ready primary required |
| `state.reset()` | Restores initial runtime snapshot; ready primary required |
| `inspect.variant(options?)` / `inspect.dom(options?)` | Bounded reads from an authorized mounted variant |
| `settings.update(patch)` | Updates session-owned viewport/theme/direction/globals |
| `debug.getSnapshot({ afterSequence?, limit? })` | Locally retained debug page `{ items, nextSequence, oldestSequence, droppedCount, gap }`; starts no instrumentation |
| `debug.subscribe(listener)` | Starts authorized observation of the mounted document; returns `{ ready, closed, unsubscribe }` |
| `debug.clear()` | Clears local debug history; sequences never restart |
| `events.subscribe(listener)` | Receives future attributable runtime events; returns unsubscribe |
| `events.clear()` | Clears retained history and dropped count |
| `plugins?.frames()` | Frame plugins the book advertises; works on data-only connections. `plugins` is optional and absent on view-session proxies |
| `plugins?.actors(pluginId)` | Actors of the plugin attached in the primary runtime, in attach order |
| `plugins?.subscribe(listener)` | Observes actor attach and detach; returns unsubscribe |
| `plugins?.open(pluginId, { actorId })` | Channel bound to exactly that actor; rejects after the actor retires |
| `channels.open(name)` | Configured application channel; never mounts a runtime |
| `docs.get(storyId)` | Lazy content DTO; no story mounting |
| `source.get({ storyId, variantId?, mode })` | `mode: 'raw'` is data-only; `'dynamic'` requires matching ready runtime |
| `tests.collect()` | Selected ready-preview definitions; no test execution |
| `tests.run({ mode, signal? })` | Explicit `'preview'` or `'server'` completed run summary |
| `mount(container, { surface, presentation?, padding?, presets? })` | Owned handle with `id`, `ready`, `unmount()`; scoped presentation for explorer only |
| `createHiddenPreview()` | Same primary lifecycle with real viewport dimensions |
| `dispose()` | Terminal idempotent `Promise<void>` rejecting pending work and closing owned resources |

### Selection {#selection}

- An unknown story or variant rejects.
- Omitting `variantId` restores a remembered variant or chooses the first; docs-only stories use `null`. An explicit `null` requests story-only selection. Identity always remains `{ storyId, variantId }`.
- Repeated same-target selections share the pending acknowledgment and its outcome. A failed or stale same-target runtime rejects with `PREVIEW_NOT_READY`; recover by unmounting and remounting after confirmed teardown. A ready same-target selection runs nothing twice.
- `selection.select()` waits for the selected runtime in the current primary, not for the final Vue presentation flush. Before acting on replacement iframe DOM or geometry, observe its current `runtimeId` with `runtime.status === 'ready'`; operations captured for a retired document reject.

### State and source {#state-and-source}

The host mirror does not own runtime callbacks, component instances, or omitted non-serializable values, and patches and reset preserve those runtime identities. Dynamic source reports `explicit`, `slot`, or `generated` provenance. Raw source reports the physical or virtual file origin. Present empty content differs from absent content.

### Tests {#tests}

Tests never retry or switch engine automatically. Server execution requires a dev source and an advertised capability, including cross-origin opt-in. Assertion failures return `summary.ok === false`; transport, dependency, runtime and collection failures reject. The optional `execution` attribution captures one run or request identity, mode, exact target and source generation. Cancellation suppresses publication immediately and observes cleanup; cancelling a preview run retires its sandbox and requires an explicit primary remount.

## Live inspection {#live-inspection}

Live inspection is disabled by default. Enable it in the source configuration, and add each authorized cross-origin host to both the inspection and embedding allowlists:

```ts [histoire.config.ts]
export default {
  inspection: { enabled: true, allowedOrigins: ['https://host.example.com'] },
  embed: { enabled: true, allowedOrigins: ['https://host.example.com'] },
}
```

After connecting, selecting a variant, and waiting for its primary mount, read the existing runtime:

```ts
const variant = await session.inspect.variant()
const dom = await session.inspect.dom({ selector: 'button', maxNodes: 50 })
console.log(variant.mode, variant.owner.target, variant.state)
console.log(dom.matched, dom.nodes, dom.truncated)
```

| Method | Capability | Purpose |
| --- | --- | --- |
| `inspect.variant(options?)` | `variant` | Bounded variant state |
| `inspect.dom(options?)` | `dom` | First matching subtree; `maxNodes` defaults to 200 (max 500), `maxDepth` to 8 (max 20) |
| `inspect.pick({ x, y })` | `pick` | Hit-tests CSS client coordinates in the runtime document and returns a selector when a story element matches |
| `inspect.highlightLease({ selector, expectedOwner })` | `highlightLease` | Returns an owned temporary overlay lease. A Vue component with a single provable story-root element can be highlighted with `componentId` instead when `highlight` and `componentHighlight` are available; ambiguous, teleported or stale targets are unavailable |
| `inspect.clearHighlight({ target, expectedOwner, leaseId })` | `highlightLease` | Clears a lease; an old lease cannot clear a successor |
| `inspect.accessibility()` | `accessibilityAudit` | Explicit bounded axe audit. Findings do not establish full accessibility compliance |

All calls share these options:

- They do not select or mount a story. They read the selected target by default; pass `target: { storyId, variantId }` for an exact mounted target.
- `expectedOwner` rejects a changed source, revision, runtime, or target.
- `signal` accepts an `AbortSignal`; `correlationId` is a trace label, not authority.
- Check `snapshot.inspection` for available capabilities. An unavailable target or withdrawn capability fails instead of selecting another target.

Results are detached, bounded, read-only observations with `mode: 'live'`, ownership, timestamp, duration, and truncation metadata. Variant state omits values that cannot be safely projected. Observations can contain application data, so grant inspection only to trusted hosts. For a fresh independent render, use [Node project inspection](./node-sdk.md#isolated-inspection). For browser pairing and agent access, see the [Devframe guide](../guide/devframe.md) and [adapter reference](./devframe.md).

## Snapshots and settings {#snapshots-and-settings}

`HistoireSnapshot` contains connection `status`, `stale`, source `{ sourceId, url, mode, epoch, revision }`, catalog, diagnostics, selection, runtime, state mirror, settings, capabilities, and bounded event history. An empty completed catalog differs from failed collection. A source epoch identifies one generation; a revision identifies one completed publication.

`runtime` exposes `status`, `mountId`, `runtimeId`, `layout`, `viewports`, and the selected visible `viewport`. Each visible ready entry carries a structured target, content rectangle, scale, and `visibleRect` in primary mount CSS coordinates. Scrolling, resize and lazy cell changes update geometry; hidden mounts have no visible boxes. Do not use geometry from an older runtime document.

```ts
const stop = session.subscribe((snapshot) => {
  for (const viewport of snapshot.runtime.viewports) {
    console.log(viewport.target, viewport.visibleRect)
  }
})
stop()
```

`settings.update()` accepts these fields:

| Field | Type |
| --- | --- |
| `responsiveWidth` | Positive finite CSS-pixel width |
| `responsiveHeight` | Positive finite CSS-pixel height or `null` |
| `rotate` | Boolean |
| `backgroundColor` | CSS color string |
| `checkerboard` | Boolean |
| `checkerboardTheme` | `'light'` or `'dark'` |
| `textDirection` | `'ltr'` or `'rtl'` |
| `colorScheme` | `'light'`, `'dark'`, or `'auto'` |
| `globals` | Up to 32 named scalar values: string, finite number, boolean, or `null` |

Globals updates replace that map and reach running variants reactively. Keys begin with a letter and contain up to 64 letters/digits/underscore/hyphen; strings are bounded to 1 KiB. All variants of a session share its globals. Settings do not change host document theme or browser storage unless persistence was requested.

Events carry `sequence`, `timestamp`, exact `target`, `runtimeId`, and a cleaned payload. The latest 1,000 events remain in `snapshot.events.items`; `droppedCount` reports retention or rate loss.

## Application channels {#application-channels}

See [exchange application messages](../guide/embedding.md#exchange-application-messages) for a walkthrough. `embed.channels` opts into named channels. Names match `^[a-z][a-z0-9-]{0,31}$` and configuration accepts at most 100 names. The source advertises allowed names through the `hostChannels` capability; unlisted names reject with `CAPABILITY_UNAVAILABLE`.

`session.channels.open(name)` returns `post(type, data): Promise<void>`, `subscribe(listener): () => void`, and `getDroppedCount(): number`. Opening before a primary mount is supported; posting requires a selected ready primary. Host messages reach only the selected variant. Subscriptions receive `{ name, type, data, runtimeId, target: { storyId, variantId } }`. The story side is [`useHostChannel`](./client.md#usehostchannel).

- Payloads are JSON only and fit a 64 KiB UTF-8 application message.
- Each runtime admits at most 50 messages per elapsed second per direction, shared across names and handles. Excess posts reject with `RATE_LIMITED`; excess inbound messages are dropped. Callback exceptions stay isolated.
- `getDroppedCount()` is a local, saturating loss counter that resets when the runtime retires. It is not an end-to-end delivery receipt.
- Unmount, navigation, source disconnect, or runtime replacement retires handles and subscriptions. Open a fresh handle and subscribe again once the replacement is ready. Channels do not queue, replay, reconnect, invoke Histoire commands, or execute supplied code.
- A successful post acknowledges admission only; use application-owned message types for replies.

## Surfaces and ownership {#surfaces}

```ts
type HistoireSurface =
  | 'explorer' | 'preview' | 'tree' | 'search' | 'toolbar'
  | 'controls' | 'docs' | 'source' | 'events' | 'tests'
```

One session permits one primary runtime mount, including the explorer canvas and hidden mounts. Competing mounts reject with `RUNTIME_IN_USE`, so await a full unmount before replacement. Multiple independent data-only surfaces and multiple sessions are supported. A failed mount still belongs to the caller and must be unmounted.

```ts
type HistoireEmbedPanel = 'controls' | 'docs' | 'source' | 'events'

interface HistoireEmbedPresentation {
  type: 'embed'
  scope: 'story' | 'variant'
  panels?: readonly HistoireEmbedPanel[]
}

type HistoireMountOptions = (
  | { surface: 'explorer', presentation?: HistoireEmbedPresentation }
  | { surface: Exclude<HistoireSurface, 'explorer'>, presentation?: never }
) & {
  /** Gutter in CSS pixels around the variant of a `preview` or scoped explorer embed. */
  padding?: number
  /** Shows the state toolbar of a `controls` surface; defaults to true. */
  presets?: boolean
}
```

- **Scoped presentation.** Connect and select a variant first; it captures the current source and target. `story` scope allows switching only within that story, `variant` scope offers no switcher, and both render one primary regardless of authored grid layout.
- **Panels** default to Controls, normalize to Controls, Docs, Source, Events order, and accept `[]` for canvas only. Unavailable Docs and Source are hidden, and Source uses raw mode.
- **`padding`** replaces the story and project padding.
- **`presets: false`** hides the state toolbar of a `controls` surface.
- Unsupported scope, panels, `padding` or `presets` values, and presentation on other surfaces, reject with `INVALID_ARGUMENT`, including for untyped callers.

URL presentation hints are validated cosmetic transport hints; selection and settings remain the parent session's authority. See [copied formats and direct document URLs](../guide/embedding.md#embed-selected-variant-or-story).

Runtime-dependent capabilities reflect readiness, and data-only surfaces never import story modules automatically. Custom controls run in a source-origin replica frame and edit canonical variant state; generic native controls patch session state. A raw `controls` mount draws custom-control dropdowns inside its own frame, while `HistoireControls` inside `HistoireProvider` draws them in the provider so they are not clipped. See [select dropdowns in controls](../guide/embedding.md#select-dropdowns-in-controls).

## Typed failures and compatibility {#typed-failures-and-compatibility}

`HistoireSdkError` exposes `code`, `message`, and optional bounded serializable `details`. Common codes:

| Code | Meaning |
| --- | --- |
| `INVALID_ARGUMENT` / `RESULT_TOO_LARGE` | Invalid finite input or bounded wire/result limit exceeded |
| `INVALID_SELECTOR` | Invalid CSS selector for DOM or accessibility inspection |
| `NOT_CONNECTED` / `DISPOSED` | Missing active source or terminal session |
| `BOOK_UNAVAILABLE` | Source bridge cannot be reached |
| `ORIGIN_DENIED` / `PROTOCOL_MISMATCH` | Exact origin or protocol range incompatible |
| `STORY_NOT_FOUND` / `STORY_AMBIGUOUS` / `VARIANT_NOT_FOUND` | Exact identity admission failed |
| `SELECTION_REQUIRED` / `PREVIEW_NOT_READY` / `RUNTIME_IN_USE` | Selected target/ready primary/ownership missing |
| `CAPABILITY_UNAVAILABLE` | Requested engine/surface unavailable |
| `DOCS_NOT_FOUND` / `SOURCE_UNAVAILABLE` | Requested content absent |
| `STALE_REVISION` / `RUNTIME_CHANGED` | Captured source/document ownership retired |
| `COLLECTION_FAILED` / `DEPENDENCY_MISSING` / `BROWSER_REQUIRED` / `BROWSER_UNAVAILABLE` | Collection or browser execution unavailable |
| `QUEUE_FULL` | Project execution lane cannot admit more work |
| `RATE_LIMITED` | Application channel exceeded its runtime/direction budget |
| `CANCELLED` / `TIMEOUT` / `INTERNAL_ERROR` | Cancelled, deadline exceeded, or operation failed |

Protocol range negotiation is independent of package version. Initial protocol 1 has no predecessor; unsupported ranges reject with both ranges in the error. Once a predecessor exists, supported compatibility uses current/predecessor protocols and capability gating. Missing features remain typed capability errors.

Connection/control requests have a 15-second transport budget; runtime/tests retain their own longer configured deadlines. Navigation, reload, restart, unmount, or disposal invalidates affected work. Disconnect marks data stale; reconnect is explicit and does not replay state mutations or tests.
