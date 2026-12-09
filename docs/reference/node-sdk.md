# Node SDK reference <Badge type="tip" text="1.0-beta.2+" />

`histoire/node` manages a Histoire project without CLI process ownership. See [embedding](../guide/embedding.md) and [production Node deployment](../guide/deploy-node.md) for browser/deployment configuration.

## Create a project

```ts [project.ts]
import { createHistoireProject } from 'histoire/node'

const project = await createHistoireProject({
  root: '/absolute/path/to/project',
  configFile: 'histoire.config.ts', // optional; relative to root
})
```

Root is required and resolves to an existing directory. Relative configuration paths resolve against that root. Construction validates paths; first operation evaluates project config/plugins. The library never changes process cwd, installs dependencies, installs process exit handlers, or calls `process.exit()`. Host owns process signals, browser installation, and final shutdown.

Vue and Svelte projects can coexist in independent contexts; Nuxt supports one active project per process. Contexts do not sandbox project code, so run untrusted projects in their own process or container.

## Project methods

| Method | Result |
| --- | --- |
| `startDev({ host?, port?, open?, mcp?, agents? })` | Managed development server handle ([details](#managed-dev-server)) |
| `createMiddleware({ httpServer, base, publicOrigin })` | Stable Connect-compatible middleware handle ([details](#attach-to-host-http-https)) |
| `build({ outDir? })` | `{ outDir, target: 'static' \| 'node' }` ([details](#build-and-preview)) |
| `preview({ host?, port? })` | Owned built-output handle with `capture` capability ([details](#build-and-preview)) |
| `runTests({ storyId?, variantId?, signal? })` | Completed project browser-test summary ([details](#project-browser-tests)) |
| `captureScreenshot(options)` | Owned PNG bytes, decoded dimensions and SHA-256 ([details](#deterministic-png-capture)) |
| `visual.listCases/run/approve()` | [Visual testing](#visual-testing) cases, comparison runs and approvals |
| `inspect.variant/dom/aria/accessibility/diagnostics(options)` | Bounded observations of a fresh isolated render ([details](#isolated-inspection)) |
| `getSnapshot()` | Stable detached public lifecycle/catalog snapshot |
| `subscribe(listener)` | Future coherent snapshots; returns unsubscribe |
| `close()` | Terminal idempotent owned-resource shutdown |

One project may own one active dev source (managed or middleware) and one independent built output handle. Building captures a fresh context and does not mutate a running dev catalog. Output directories are claimed while in use; choose different output roots for concurrent builds and `preview()` handles. `outDir` resolves against project root when relative. Configured `build.target` remains authoritative.

## Managed dev server

```ts
const dev = await project.startDev({ host: '127.0.0.1', port: 0, open: false })
await dev.ready
console.log(dev.url)
await dev.restart()
await dev.close()
await project.close()
```

`host` is a hostname, or `true` to bind external interfaces. Set `mcp: false` and `agents: false` for headless runs that do not need the MCP HTTP adapter or agent/comment services. Port `0` selects an actual ephemeral port. Handles expose `url`, `status`, `ready`, `restart()`, and `close()`. Readiness includes initial completed catalog publication, not listener binding alone. Restart replaces generation and invalidates work owned by the old source; handle identity remains stable. Close is idempotent and joins owned watcher/server/browser cleanup.

## Attach to host HTTP/HTTPS

Pass a caller-owned Node HTTP/1 or HTTPS server, explicit base, and externally visible HTTP(S) origin. Attach middleware with original full request URLs, start host listener, then await `ready`:

```ts [host.ts]
import { once } from 'node:events'
import { createServer } from 'node:http'
import connect from 'connect'
import { createHistoireProject } from 'histoire/node'

const app = connect()
const httpServer = createServer(app)
app.use('/api/health', (_request, response) => {
  response.setHeader('content-type', 'application/json')
  response.end('{"ok":true}')
})

const project = await createHistoireProject({ root: '/absolute/path/to/project' })
const book = await project.createMiddleware({
  httpServer,
  base: '/_stories/',
  publicOrigin: 'http://127.0.0.1:3000',
})
app.use(book.middleware)

httpServer.listen(3000, '127.0.0.1')
await once(httpServer, 'listening')
await book.ready
console.log(book.url)

// Existing middleware reference remains valid across config restart.
await book.restart()

// Host still owns its API, unrelated WebSocket, and listener.
await project.close()
await new Promise<void>((resolve, reject) => {
  httpServer.close(error => error ? reject(error) : resolve())
})
```

Do not strip the base before delegating to `book.middleware`. It is one stable function that switches active generation internally. HMR routes use the project base and supplied host server. Duplicate active bases on one host server are rejected. Closing Histoire removes its own upgrade listeners/connections/watchers; it never listens on or closes caller server. Set `mcp: false` in book config when shared hosting does not need the separate dev MCP listener.

## Build and preview

```ts
const built = await project.build()
console.log(built.outDir, built.target)

const preview = await project.preview({ host: '127.0.0.1', port: 0 })
await preview.ready
console.log(preview.url, preview.capture)
await preview.close()
```

For a custom build output, set the same `outDir` in project configuration before acquiring preview. Preview validates an immutable built snapshot; original source/config is not used for captured target lookup. Copy complete Node output when moving a Node artifact; private metadata is required for validated capture and has no public HTTP route.

`preview()` is a library-owned book listener. Production Node deployment runs built `server.mjs` with its own MCP/auth/process contract; see [deployment guide](../guide/deploy-node.md).

## Project browser tests

```ts
const abort = new AbortController()
const summary = await project.runTests({
  storyId: 'button',
  variantId: 'primary',
  signal: abort.signal,
})
console.log(summary.ok, summary.tests)
```

Omit IDs for a project run or supply exact story-only/variant filters. `variantId` requires `storyId`; invalid or ambiguous IDs reject. A ready dev source supplies captured target metadata. Without dev, runner acquires fresh root-owned context. This method uses project Vitest/browser dependencies; it is distinct from production artifact's compiled built-output execution.

Server tests serialize per project and hold the lane through cleanup. Cancellation rejects publication immediately and observes worker/browser shutdown before admitting next work. Unconfirmed cleanup quarantines the lane. Assertion failures return completed summary; missing dependencies, failed collection, unavailable engines and transport failures reject with typed errors. SDK execution does not retry automatically. Isolated runner workers own Vitest process effects; parent cwd, env, exit code and process handlers remain unchanged.

Install required project test dependencies and browser binaries as explicit setup, using [browser testing guide](../guide/testing.md). Metadata/dev/build do not install them for you.

## Isolated inspection

Choose an already ready dev or built source explicitly. Each operation renders a fresh isolated variant, so it does not read unsaved state in a mounted session. It requires project Playwright and a working Chromium installation.

```ts
const target = { source: 'dev' as const, storyId: 'button', variantId: 'primary' }
const variant = await project.inspect.variant(target)
const dom = await project.inspect.dom({ ...target, selector: 'button' })
const aria = await project.inspect.aria({ ...target, selector: 'button' })
const diagnostics = await project.inspect.diagnostics({ ...target, observationMs: 250 })
console.log(variant.mode, variant.source, variant.state)
console.log(dom.nodes, aria.snapshot, diagnostics.entries)
```

`source` is `'dev'` or `'preview'` and never falls back to another source. Supply exact `storyId` and `variantId`; optional `expectedRevision` rejects a different source publication and `signal` cancels the operation. Optional viewport, globals, color scheme, and text direction follow capture settings; inspection defaults to 1280 × 800 CSS pixels.

`variant` returns bounded state and automatic prop metadata. `dom` inspects the first CSS match, with `maxNodes` and `maxDepth` limits. `aria` returns Playwright's ARIA snapshot, bounded by `maxCharacters`; it describes accessibility structure and is not an automated accessibility audit. `accessibility` runs an isolated, story-scoped axe scan (optional `selector`) and returns its results with `mode: 'isolated'`, source, target and viewport; it is not a compliance certification. `diagnostics` returns bounded, sanitized console, page, and network observations; `observationMs` is 0–2000 and defaults to 250. Results include `mode: 'isolated'`, source identity, timestamp, duration, and truncation metadata. Source replacement or cancellation rejects work instead of publishing a result for a successor.

Use [live session inspection](./sdk.md#live-inspection) to observe an authorized mounted variant and its unsaved state.

## Deterministic PNG capture

```ts
const capture = await project.captureScreenshot({
  storyId: 'button',
  variantId: 'primary',
  width: 720,
  height: 560,
  deviceScaleFactor: 2,
  colorScheme: 'dark',
  textDirection: 'ltr',
  globals: { density: 'compact' },
})
console.log(capture.mimeType, capture.width, capture.height, capture.sha256)
// capture.png is an owned Uint8Array; host decides storage/publication.
```

Capture requires one ready built output (`project.preview()` handle) or dev source. If a `preview()` handle exists, it is selected first; an unavailable or stale built output does not silently fall back to dev. Source/target ownership is captured before queuing. Navigation/restart/close invalidates queued/active work. Capture uses the same canonical browser host and execution lane as MCP, without MCP artifact URIs or retention identities.

| Option | Bound/default |
| --- | --- |
| `storyId`, `variantId` | Required exact non-empty IDs |
| `width` | Integer CSS pixels, 1–3840; default 480 (the MCP screenshot tool defaults to 1280) |
| `height` | Integer CSS pixels, 1–2160; default 320 (the MCP screenshot tool defaults to 800) |
| `deviceScaleFactor` | Integer 1–3; default 1 |
| `colorScheme` | `'light'`, `'dark'`, `'auto'`; source default if omitted |
| `textDirection` | `'ltr'`, `'rtl'`; source default if omitted |
| `globals` | Same finite scalar map as session settings; source defaults if omitted |
| `signal` | Optional `AbortSignal` |

Returned dimensions are decoded PNG pixels: CSS width/height multiplied by DPR, up to 11520 by 6480. PNG has an independent 4 MiB limit. Supplied globals replace source defaults. Input validation precedes queue/browser admission.

Screenshot contexts disable animations/transitions/caret, emulate reduced motion, use UTC and en-US, then await fonts and two frames. These screenshot defaults do not change ordinary preview-test locale/timezone. Arbitrary application nondeterminism remains project-owned. Missing browser dependency reports `DEPENDENCY_MISSING`; installed dependency/executable launch failure reports `BROWSER_UNAVAILABLE`.

Batch screenshots, arbitrary selectors/scripts, element rect capture, and a browser screenshot SDK are outside this API.

## Visual testing

`project.visual` runs [visual testing](../guide/visual-testing.md) against a ready dev source. It rejects with "static sources are unsupported" when a built `project.preview()` handle exists. It requires `visual` in project config and project Playwright with Chromium.

```ts
const cases = await project.visual.listCases() // HistoireVisualCase[]
const summary = await project.visual.run({ profileId: 'desktop', incremental: true })
console.log(summary.ok, summary.total, summary.results.map(r => r.status))

const receipts = await project.visual.approve({
  runId: summary.id,
  resultIds: summary.results.filter(r => r.status === 'changed').map(r => r.id),
})
```

| `run` option | Meaning |
| --- | --- |
| `storyId`, `variantId` | Exact filters; `variantId` requires `storyId` |
| `caseId`, `profileId` | Exact case and profile filters |
| `baselineRef` | Compare against baselines committed at this Git ref instead of the working tree |
| `incremental` | Capture only comparisons without valid retained evidence |
| `signal` | Optional `AbortSignal`; cancels only this run |

Filters intersect; unknown or empty selections reject. `run` resolves to `HistoireVisualRunSummary` (`state`, `ok`, `total`, `results`, `reportPath`, `htmlPath`). Each `HistoireVisualResult` has `status` of `passed`, `changed`, `missing`, `incompatible`, `error` or `cancelled`, plus pixel diff data and image names. `approve` accepts exact completed-run result IDs, never recaptures, and returns one `HistoireVisualApprovalReceipt` (`resultId`, `status: 'approved' | 'conflict' | 'error'`, `error?`) per result, so partial successes and conflicts are preserved. Types `HistoireVisualCase`, `HistoireVisualResult`, `HistoireVisualRunOptions`, `HistoireVisualRunSummary`, `HistoireVisualApprovalReceipt` and `HistoireVisualApproveOptions` are exported from `histoire/node`.
