# Deploy to Node.js

Build a Node.js artifact to serve your compiled book and MCP from one production server. The artifact runs with Node.js 22.12 or later and includes everything needed to serve the book.

## Build

```sh
pnpm exec histoire build --target node
```

`histoire build` defaults to a static book. To make Node.js the project default, set `build.target`.

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  outDir: '.histoire/dist',
  build: {
    target: 'node',
    node: { includeSource: true },
  },
})
```

CLI `--target static|node` overrides config. Node output contains:

```text
.histoire/dist/
  server.mjs
  package.json
  public/                 compiled book and browser assets
  private/
    manifest.json         immutable catalog, settings, and content hashes
    content/              docs and optional raw source
```

Copy the entire output directory. Serve it through `server.mjs`, which validates the manifest and asset/content hashes before accepting requests. The private directory has no public HTTP route. Failed builds preserve the previous successfully published output.

`build.node.includeSource: false` omits raw source from the private MCP content store. The book's **Source** panel and public browser assets still contain whatever source the book normally builds. Review those public files before deploying.

## Run

With MCP enabled, set `HISTOIRE_MCP_TOKEN` through deployment secrets before starting. Use canonical hexadecimal or base64url encoding of at least 32 random bytes. See [token setup](./mcp.md#development-http).

```sh
cd .histoire/dist
HOST=0.0.0.0 PORT=3000 PUBLIC_ORIGIN=https://stories.example.com npm start
```

The server captures the token privately before loading optional browser dependencies.

`node server.mjs` and `npm start` start the same server. `HOST` defaults to `0.0.0.0` and `PORT` to `3000`. For a remote bind, set `PUBLIC_ORIGIN` to the exact HTTP(S) origin, including any non-default port. Omit paths, queries, credentials, and the trailing slash. Loopback binds derive the origin from the listener.

```sh
HOST=127.0.0.1 PORT=3000 node server.mjs
```

MCP defaults to the build's `mcp` enabled setting. Runtime `--mcp` enables it; `--no-mcp` disables it. Both together fail. Book-only hosting needs no token:

```sh
HOST=0.0.0.0 PORT=3000 PUBLIC_ORIGIN=https://stories.example.com node server.mjs --no-mcp
```

Dev `mcp.port` has no effect here. The book, MCP, and health routes use the same listener and built base. For base `/book/`:

```ts [histoire.config.ts]
export default defineConfig({
  vite: { base: '/book/' },
  build: { target: 'node' },
})
```

| Route | Purpose |
| --- | --- |
| `/book/` | Compiled book |
| `/book/__histoire/mcp` | Bearer-authenticated MCP |
| `/book/__histoire/health` | Bounded liveness status |
| `/book/__histoire/ready` | 200 once validated and ready; otherwise 503 |

Health/readiness expose no catalog, paths, credentials, or operation results. Base paths containing Unicode or spaces use their canonical URL encoding. Use URLs printed by the server or returned by MCP.

## Reverse proxy

Terminate TLS at your proxy and set `PUBLIC_ORIGIN` to the public origin, for example `https://stories.example.com`. Preserve that exact public Host when forwarding MCP requests, including its port if non-default. Forward `Authorization` and MCP protocol headers. Keep the built base unchanged. Histoire validates Host and any supplied Origin against `PUBLIC_ORIGIN`; it does not infer authority from forwarded headers.

Use one server process per operation lifetime or route a client's operation polling/cancellation/resources to the same process. Jobs, request-key retention, and PNG/test results live in memory; they are not shared across replicas or process restarts.

SIGINT/SIGTERM stop admission, mark readiness unavailable, cancel owned jobs, and close browser/listener resources. If cleanup cannot be confirmed, restart the process before admitting further execution.

## Optional browser execution

Node alone serves metadata, docs, source, and variant URLs. Screenshots, rendered inspection, and compiled tests through the SDK or MCP need a browser on the deployment machine. Without one, read tools keep working and screenshots report as unavailable. The development setup panel exists only on the dev server.

The build records at most one optional driver (`playwright` or `playwright-core`) in the generated `package.json`. Install it in the deployment directory, then install a browser:

```sh
cd .histoire/dist
npm install --omit=dev
npx playwright-core install chromium --only-shell
```

Use `npx playwright install chromium` instead when the selected driver is `playwright`. An installed stable Chrome or Microsoft Edge also works without another download. Drivers older than Playwright 1.49 have no headless shell: install their default Chromium without `--only-shell`.

By default, `HISTOIRE_BROWSER_SOURCE=auto` tries the matching Chromium headless shell, cached full Chromium, stable Chrome, then stable Edge. Set the variable to `headless-shell`, `chromium`, `chrome`, `msedge`, or `executable` to choose one source, and set `HISTOIRE_BROWSER_EXECUTABLE_PATH` for `executable`. An incompatible combination fails instead of falling back. Project `browser` config and build-machine paths are never copied into the artifact.

```sh
HISTOIRE_BROWSER_SOURCE=chrome node server.mjs
```

On Linux, a missing-library failure is fixed with `npx playwright install-deps chromium` (or `playwright-core`).

Compiled tests use the `built-preview` engine and run the embedded test session in isolated browser contexts. They need neither project Vitest nor `@vitest/browser-playwright` on the server, but the build must include the embedded test runtime, or the server reports `CAPABILITY_UNAVAILABLE`. They cover selected stories and variants only. Use your project's Vitest workflow for CLI reporters, coverage, snapshot updates, and `allowOnly` policy.

`histoire preview` serves a static build locally. Run `server.mjs` for Node deployment and MCP.
