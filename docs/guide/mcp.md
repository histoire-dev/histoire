# MCP server <Badge type="tip" text="1.0-beta.2+" />

Connect a Model Context Protocol (MCP) client to read stories, docs, source, and variant URLs. With a browser available, the client can also capture screenshots, inspect rendered variants, and run story tests.

Rendered inspection uses a fresh isolated runtime. To read unsaved state and events in a mounted browser session, configure the authenticated adapter in the [Devframe live-inspection guide](./devframe.md).

## Development HTTP

Start your existing project:

```sh
pnpm exec histoire dev
```

MCP starts automatically at `http://127.0.0.1:6007/mcp`. Use the endpoint printed by Histoire: an occupied default port selects an available port. The book and MCP use separate listeners. Changing the book's `--host` does not expose MCP outside loopback.

Configure your MCP client with that HTTP URL. Local access needs no token. To require bearer authentication, supply `HISTOIRE_MCP_TOKEN` through your process environment and set the client's `Authorization: Bearer <token>` header. Tokens must be canonical hexadecimal or base64url strings encoding at least 32 random bytes. Generate one with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep credentials in your environment or secret manager. Histoire captures and removes this variable before loading project config.

Loopback without a token trusts one local principal. When several projects or untrusted code share a network namespace, set `HISTOIRE_MCP_TOKEN` or disable MCP with `--no-mcp`.

```sh
pnpm exec histoire dev --no-mcp
pnpm exec histoire dev --mcp-port 6010
pnpm exec histoire dev --mcp-port 0
```

An explicitly selected occupied port fails. `--mcp` overrides `mcp: false`; `--mcp-port` also enables MCP. Combining either with `--no-mcp` fails. Config can disable MCP or select its port:

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  mcp: { enabled: true, port: 6010 },
})
```

## Stdio

Use the installed executable and an absolute project root. Stdio owns a separate Histoire runtime with an ephemeral loopback book listener and no dev HTTP MCP listener.

```sh
pnpm exec histoire mcp --root /absolute/path/to/project
```

Generic client configuration, replacing paths with your installed locations:

```json [mcp.json]
{
  "mcpServers": {
    "histoire": {
      "command": "/absolute/path/to/node",
      "args": [
        "/absolute/path/to/project/node_modules/histoire/bin.mjs",
        "mcp",
        "--root",
        "/absolute/path/to/project",
        "--config",
        "histoire.config.ts"
      ]
    }
  }
}
```

Omit `--config` to use normal config discovery. Relative config paths resolve against `--root`. Stdout carries only MCP messages; project/config/plugin output goes to stderr. Closing stdin or sending SIGINT/SIGTERM closes the owned runtime. Discovery loads trusted project code, as normal `histoire dev` does.

## Read stories and content

Call `histoire_get_project` first. Wait for `status: "ready"`, then call `histoire_list_stories`. Use returned story and variant IDs exactly; IDs are not filesystem paths. `revision` identifies a completed catalog publication. Pass `expectedRevision` when subsequent reads must match that publication.

The six read tools require no browser. Docs prefer sibling Markdown, then standalone Markdown, then collected plain text. Source reads return registered file or virtual module text; files outside the project root are unavailable. Tools return bounded pages and hashes. Follow `nextCursor`, `nextOffset`, or `nextLine`; refresh the catalog after `STALE_REVISION` or `CURSOR_EXPIRED`.

`histoire_get_preview` returns book and sandbox URLs for one exact variant. Let Histoire encode IDs and handle the configured base/router mode. Resource URIs returned by tools expose the same content without changing source or docs text.

## Browser setup {#browser-setup}

Screenshots, rendered inspection, and story tests need a browser. Check the existing setup before installing anything:

```sh
pnpm exec histoire screenshot-setup
pnpm exec histoire screenshot-setup --check
pnpm exec histoire screenshot-setup --json
```

- The first form reads package and installation metadata without launching a browser.
- `--check` launches and closes a browser without loading a story.
- `--json` writes one setup snapshot, or a bounded `{ error }` object, to stdout.
- `--root <directory>` and `-c, --config <file>` inspect another project.

Neither form installs anything. A metadata read exits `0` when the setup is ready or unverified and `1` when it needs action. `--check` exits `0` only when ready. Invalid arguments, roots, or config exit `2`. You can also run the check from the **Screenshot** menu in the canvas toolbar during development, which offers a repair command when one applies.

Pick the fix that matches your situation, then rerun the check:

| Situation | Fix |
| --- | --- |
| Chrome or Edge is installed but no driver | `pnpm add -D playwright-core` |
| No supported browser, Playwright 1.49 or newer | `pnpm add -D playwright`, then `pnpm exec playwright install chromium --only-shell` |
| Shell issues, or you want full Chromium | Set `browser: { source: 'chromium' }`, then `pnpm exec playwright install chromium --no-shell` |
| Older supported Playwright | `pnpm exec playwright install chromium` (upgrade the driver to select a shell or channel explicitly) |
| Missing system libraries on Linux | `pnpm exec playwright install-deps chromium` |

If the project only has `playwright-core`, run the same commands with `playwright-core` instead of `playwright`. `playwright-core` is a smaller opt-in driver for screenshots and rendered inspection: it ships no browser binaries and does not enable development tests.

With Playwright 1.49 or newer, automatic setup tries these in order: the matching Chromium headless shell, the matching cached full Chromium, stable Google Chrome, then stable Microsoft Edge. Older drivers use their default Chromium before Chrome and Edge. Histoire only moves to the next candidate when browser startup fails for a classified setup reason. Once a story starts loading, failures stay capture failures. Chrome and Edge may render differently from the pinned Chromium, so set an explicit `source` when you need repeatable output. See the [`browser` config](../reference/config.md#browser). Explicit sources have no fallback.

For a deployed artifact, follow [Node browser setup](./deploy-node.md#optional-browser-execution) on the deployment machine.

### Test dependencies

Development tests use the project's Vitest and the matching `@vitest/browser-playwright` provider, which `playwright-core` does not satisfy. See the [browser testing guide](./testing.md) for installation. Headed Vitest work may also need full Chromium. Missing peers leave read tools available, and project capabilities explain why execution is unavailable. Browsers are installed explicitly, never during an MCP call.

## Screenshots and tests {#screenshots-and-tests}

### Run a job

Start a job with a fresh, caller-generated UUID `requestKey`, and use this input with `histoire_capture_screenshot` or `histoire_run_tests`:

```json
{
  "storyId": "button",
  "variantId": "default",
  "requestKey": "00000000-0000-4000-8000-000000000001"
}
```

Poll `histoire_get_operation` with the returned `operationId`. Terminal states are `completed`, `failed`, and `cancelled`. `histoire_cancel_operation` requests cancellation; `cancelling` means cleanup still owns the queue slot. Cancellation cannot undo side effects performed by trusted story tests.

Identical retries with the same key and parameters return the same operation during retention. A changed target returns `REQUEST_KEY_CONFLICT`. Results expire after ten minutes or earlier storage eviction, and an expired result never implies a safe automatic rerun. Read large PNGs through `artifactUri`, and page retained test details through the operation resource.

### Screenshot options

Screenshot input also accepts an integer `deviceScaleFactor` from 1 to 3 and primitive `globals`, for example `{ "theme": "contrast" }`. Width and height are CSS pixels; PNG dimensions include the device scale. Captures disable animations, transitions, and the caret, use reduced motion, UTC, and `en-US`, and wait for fonts plus two animation frames. PNG bytes are capped at 4 MiB, including at maximum dimensions.

Stories read globals through `useHistoireGlobals()` from `histoire/client`, and `preview.globals` in the config supplies defaults. A new device scale or globals under an existing request key returns `REQUEST_KEY_CONFLICT`; key order alone does not.

`sandboxUrl` needs Histoire's trusted same-origin wrapper to become ready. For external screenshot automation, use `histoire_capture_screenshot` or the shared Node SDK capture API.

### Run tests

Development uses the project's Vitest browser runner (`project-vitest`). [Node deployments](./deploy-node.md) run compiled story tests (`built-preview`) with Playwright, without project Vitest or runtime source collection. This covers selected story or variant tests, not project-wide tests, coverage, snapshot updates, watch mode, or CLI reporters. Explicit test and hook deadlines still apply. A story with no tests succeeds with zero tests, and failed assertions, uncollected stories, and infrastructure failures are reported separately.

Each job gets a fresh browser context, and jobs share one execution lane. A config restart invalidates old operations and artifacts. If browser or Vitest teardown cannot be confirmed, execution stays unavailable until the process restarts, while read tools remain usable. See the [MCP reference](../reference/mcp.md) for limits and error codes.

## Inspect a rendered variant

Four tools start a fresh isolated variant for inspection:

- `histoire_inspect_variant`: current JSON state and framework-provided automatic prop metadata, including defaults and current values.
- `histoire_inspect_dom`: bounded element subtree, selected attributes, text, CSS geometry and computed styles.
- `histoire_inspect_accessibility`: Playwright ARIA snapshot with rendered roles and accessible names; no accessibility audit.
- `histoire_get_runtime_diagnostics`: startup console, page errors, failed requests and HTTP errors, with optional observation after readiness.

For example, call `histoire_inspect_dom` with:

```json
{
  "storyId": "button",
  "variantId": "default",
  "requestKey": "00000000-0000-4000-8000-000000000002",
  "selector": "button",
  "maxNodes": 20
}
```

Poll `histoire_get_operation` with the returned `operationId`, as for screenshots. All four accept screenshot viewport, globals, color scheme and direction settings. Inspection reports the fresh mount; it does not read unsaved control changes in an open book. Results remain bounded and report `truncated`; prop metadata depends on framework support. Diagnostics can complete with `previewReady: false` and captured mount failures. See [rendered inspection reference](../reference/mcp.md#rendered-inspection) for inputs, output fields and limits.

## Framework compatibility

Check the [supported framework and Vite versions](./getting-started.md#supported-frameworks) first. Browser operations also need the [browser setup](#browser-setup) for the environment where Histoire runs.

## Hosting and scope

[Build a standalone Node server](./deploy-node.md) to expose MCP alongside a deployed book. Static hosting serves the book without MCP. MCP offers no file writes, shell commands, arbitrary browser scripts, browser interactions, control-state mutation, or SSR rendering. HTTP accepts native MCP clients with exact Host/Origin validation; it does not advertise browser CORS or an OAuth authorization server.

In CLI dev, config changes replace entire runtime process after cleanup. This also closes its MCP HTTP sessions. Reconnect MCP client to the announced endpoint after restart (`--mcp-port 0` can produce a new endpoint); project identity remains stable for the CLI session, while generation/revision changes invalidate old results. SDK hosting and stdio MCP retain their existing lifecycle adapters.
