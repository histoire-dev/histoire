---
title: Histoire 1.0 beta.1 to beta.6
description: A new workbench, a plugin system with a marketplace, React and Svelte 5, an MCP server, visual testing and a lot more. Everything that landed since beta.1.
date: 2026-12-07
author: Guillaume Chau
---

# Histoire 1.0 beta.1 to beta.6

Since `v1.0.0-beta.1` in January, **325 commits** have landed: 91 features, 139 fixes and 13 performance improvements, shipped across `beta.2` to `beta.6`. This is the biggest stretch of the 1.0 rewrite so far. Histoire now has a completely rebuilt workbench, a plugin system with its own marketplace, first-class React and Svelte 5 support, and tooling for AI agents.

![The new Histoire workbench in dark mode](/blog/since-beta-1/workbench-dark.png)

::: tip Highlights
- A redesigned workbench with a smarter canvas, a measure tool and a props matrix
- **AI agents** in the workbench: ACP agents, canvas comments, plan approvals and an MCP server
- A plugin system, a marketplace and official **Accessibility** and **Designs** plugins
- **React**, **Svelte 5**, **SvelteKit 3**, **Vue Vapor**, **Nuxt** and **Quasar** support
- A **Vitest runtime** that lets you mock modules in stories, plus visual regression testing
- Embeds and a browser and Node SDK
- A new CLI, a dev proxy and a much faster sandbox
:::

## Breaking changes

::: warning Read before upgrading
- The legacy **grid sandbox** and the pre-release compatibility shims are gone.
- Stories run in a new **iframe and Vitest based runtime**, which brings real `vi.mock` support to stories. The legacy workbench UI and its legacy stores were removed.
- Tooling moved to **TypeScript 7** and **Vite 8**.

See the [migration guide](/guide/migration) for the full list and the steps to upgrade.
:::

## A redesigned workbench

The workbench was rebuilt on Tailwind v4 with a shared pane layout, density settings and polished light and dark themes. The home page now shows your stories as browsable cards with a search box that also finds documentation pages.

![Home page with browsable groups and guides](/blog/since-beta-1/home.png)

### A smarter canvas

The canvas got most of the attention:

- **Auto fit content** sizing makes the frame hug your component. The canvas remembers each story's view.
- Zoom up to **2000%**, with wheel zoom snapping back to 100%.
- Resize handles, checkerboard backgrounds in light and dark, and bounded panning.
- Story **layout** width, height and padding, so a story can describe the space it lives in.
- **Remount** a frame to replay mount animations.
- Variant virtualization and faster story switching keep big stories snappy.

![A single variant at 244% zoom with auto fit sizing](/blog/since-beta-1/canvas.png)

There is also a UI visibility menu, a hide-UI toggle (Escape brings everything back), richer context menus, relevance-ranked search and guided empty states for inspector tabs.

### Measure tool

Debug spacing without leaving Histoire. The measure tool draws parent guides, sibling gaps and the box model on top of your component. Lock an element, then hold <kbd>Shift</kbd> and hover another to compare them. A breadcrumb toolbar shows the element path and lets you jump to the parent or first child.

![Measuring a button in the story frame](/blog/since-beta-1/measure.png)

### Props matrix

Render every combination of two props at once. The matrix now supports **numeric and custom axes**, and stories can declare their own values:

```vue
<Story
  title="Button"
  :matrix="{
    axes: {
      variant: ['primary', 'secondary', 'ghost', 'danger'],
      size: ['sm', 'md', 'lg'],
    },
  }"
>
  <Variant title="Primary">
    <Button variant="primary" size="md" label="Continue" />
  </Variant>
</Story>
```

Pick **Rows** and **Columns** in the toolbar, swap them, and save an interesting cell as a variant.

![A 3 by 3 matrix of the button's size and color](/blog/since-beta-1/matrix.png)

## AI in the workbench

Histoire now treats coding agents as part of the design loop. You point an agent at a real, rendered component instead of describing it, and it gets the context a human reviewer would have.

### Bring your own agent

Histoire speaks the [Agent Client Protocol](https://agentclientprotocol.com/) (ACP), so any ACP agent can work on your stories. Open **Settings > AI agents (ACP)**, enable local agents and pick one from the **registry catalog**, or add your own command.

![AI agents settings with the ACP registry catalog](/blog/since-beta-1/ai-settings.png)

- Registry agents come with their published logos and a **managed launch**: Histoire runs the exact registry version through `npx`, `uvx` or a checksum-verified binary, and never downloads anything just by opening the catalog.
- Set a default **model** and **effort** per agent, or keep the adapter default.
- Share safe presets with your team using **Save to project**. Environment values and credentials stay in a private per-user file and are redacted from replies and logs.
- The catalog is cached for 24 hours and works offline.

### Threads and canvas comments

Open **AI** in the left rail to start a free-form thread, or press <kbd>C</kbd> and click the canvas to pin a **comment** to a point on a story variant. Both kinds of thread share one place, with pinned threads showing their pin number and opening on the canvas when selected.

A comment carries what a screenshot and a description never could:

- the story and variant, and the selected **element selector**
- JSON-safe state and **prop overrides**, if you opt in
- a captured **screenshot** of the frame (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>)
- the story **source file** reference

Write messages with `@` to mention project files and `/` for the agent's slash commands, or paste and drop images straight into the box. Each thread keeps its own session, so follow-ups continue the conversation. Replies stream in, with a summary of the files the agent changed and links to the stories it touched. Threads live in `.histoire/threads.json` and can be archived.

![Pinning a comment on the canvas and sending it to an agent](/blog/since-beta-1/ai-comment.png)

### Plan approvals and permissions

Agents stay on a leash you control. Edit and terminal requests show an approval card with **Deny**, **Allow once** and **Allow for session**. Or set a policy per category: **Ask**, **Allow in `src/`**, **Allow** or **Never**. Plan mode approvals and agent questions (elicitations) appear right in the thread, so you can approve a plan before any file is touched.

### MCP server

Agents outside Histoire can use it too. `histoire dev` starts an [MCP server](/guide/mcp) automatically. The default endpoint is `http://127.0.0.1:6007/mcp`, local access needs no token, and you can require a bearer token or switch it off with `--no-mcp`.

```sh
pnpm exec histoire dev
```

For clients that spawn their own server, there is a stdio mode:

```sh
pnpm exec histoire mcp --root /absolute/path/to/project
```

What an agent can do with it:

- **Read** stories, docs, source and exact variant URLs, in bounded pages.
- **Capture screenshots** of a variant, at 1 to 3 times scale.
- **Inspect a rendered variant** in a fresh isolated runtime: state and prop metadata, DOM subtrees with computed styles, ARIA snapshots and console and network diagnostics.
- **Run story tests** and poll the operation until it completes, with request keys that make retries safe.

Reading needs no browser. Screenshots and tests need Playwright, and `histoire screenshot-setup` checks your browser setup without installing anything. To read unsaved state and events from a mounted browser session, use the [Devframe live inspection guide](/guide/devframe).

::: tip Keep it local
Histoire does not host any model. Agents run on your machine, threads are stored in `.histoire/`, and static books never expose the development channel. Set `comments: { enabled: false }` to turn canvas comments off entirely.
:::

## More frameworks

| Framework | What is new |
| --- | --- |
| React | `@histoire/plugin-react` for React 18 and 19 |
| Svelte | Svelte 5 and SvelteKit 3 |
| Vue | Vapor mode stories, app lifecycle hooks and dark mode sync |
| Nuxt | Stories run without app-side workarounds, with a separate build dir |
| Quasar | `@histoire/plugin-quasar` for Quasar CLI (Vite) |

## Testing

Histoire now treats a story as something you can test, capture and compare, not only look at.

### A real Vitest runtime: mock anything in your stories

The biggest change under the hood: stories now run in a real **Vitest browser runtime**, inside the same isolated iframes Histoire uses to render your variants. The old integrated renderer is gone, and with it a long list of limitations. Your stories now go through Vitest's module pipeline, which means **`vi.mock` just works in stories**:

```vue
<script lang="ts">
import { vi } from 'vitest'

// Replace a module for this story, exactly like in a Vitest spec.
vi.mock('./greeting', () => ({
  getGreeting: vi.fn((name: string) => `Mocked by Vitest for ${name}`),
}))
</script>
```

- Mock API clients, composables, routers or whole modules, then **render the component in the state you want to see**: loading, empty, error, offline. No more test-only props or fake providers just to make a story look right.
- The mock is active everywhere the story runs: in the canvas, in custom `#controls`, and in the tests.
- It uses **your project's Vitest** (Vitest 5, or a matched Vitest 4.1.10+ pair), so you keep your versions and config.

Install it once in the project:

```sh
pnpm add -D vitest @vitest/browser-playwright playwright
```

::: warning Migrating
Remove the deprecated `iframe: false` layout option. In tests, use the provided `canvas`. In story code, use the story iframe's own `window` and `document`.
:::

### Story tests

Register tests next to the story with `onTest`. They run against the mocked, rendered variant, and use the provided `canvas` to inspect it:

```ts
import { onTest } from 'histoire/client'
import { describe, expect, it, vi } from 'vitest'
import { getGreeting } from './greeting'

onTest(({ canvas }) => {
  describe('greeting', () => {
    it('renders the mocked dependency output', () => {
      expect(canvas.textContent).toContain('Mocked by Vitest for Histoire')
    })

    it('calls the mocked module with the visitor name', () => {
      expect(vi.mocked(getGreeting)).toHaveBeenCalledWith('Histoire')
    })

    it.skip('localizes the greeting', () => {})
    it.todo('animates the greeting')
  })
})
```

- Run them from the **Tests** panel in the workbench, from the inspector's **Tests** tab, with `histoire test`, or by pressing <kbd>t</kbd> in the dev terminal.
- `.only`, `.skip` and `.todo` work, along with hooks, `onTestFinished` and `onTestFailed`.
- Every test case gets its own isolated mount. Suite hooks wrap each one.
- Collection is cached, runs in isolated workers and shows progress. Concurrency is capped by `test.maxWorkers`, which defaults to half your CPUs, or fewer when memory is short.
- A test eligibility analysis decides which stories can run tests.

Failures show up right where you work. Here a story with a mocked module has two passing tests, one failing assertion with its message and stack trace, and a skipped and a todo case. The Tests panel on the left lists failing stories, while the inspector shows each case:

![A story with a mocked module: passing, failing, skipped and todo tests](/blog/since-beta-1/tests.png)

The [Accessibility plugin](#plugins-and-marketplace) plugs into the same runner, so an axe-core audit can run as a story test too. That is the passing "Accessibility (axe-core)" case above.

### Visual regression testing

Turn on `visual: {}` in your config and every renderable variant becomes a visual case. Histoire captures each one with reproducible settings (animations off, reduced motion, fixed locale and timezone, fonts settled) in one or more **profiles**:

```ts
export default defineConfig({
  visual: {
    baselineRef: 'main',
    profiles: [
      { id: 'desktop-light', width: 1024, height: 640, colorScheme: 'light' },
      { id: 'desktop-dark', width: 1024, height: 640, colorScheme: 'dark' },
    ],
    threshold: 0.1,
  },
})
```

In the workbench, open **Tests > Visual** to review:

- Compare the baseline and the new capture side by side, as a diff, or with an opacity overlay. Zoom and pan are shared.
- **Create baseline** or **Approve baseline** one result, or select several and approve them together.
- **Run** only recaptures what is missing, stale or errored. **Run all** recaptures everything.
- **Compare to main** reads approved images from a Git ref without checking anything out.
- Results are saved in `.histoire/visual/`, so they survive restarts and interrupted runs.

Here a label change on one button is flagged as changed. The diff view highlights the pixels that moved (1.797%), and you can switch to side by side, overlay or slider views.

![Reviewing a visual change in the workbench diff view, with Approve baseline ready](/blog/since-beta-1/visual-review.png)

Every run also writes a self-contained HTML report with the same side by side, diff, overlay and slider views, ready to upload from CI:

![The restyled offline HTML report with a changed and two passing variants](/blog/since-beta-1/visual-report.png)

Then take the same cases to CI:

```sh
histoire visual --baseline-ref main
histoire visual --incremental
histoire visual --update --case <case-id>
```

The command exits with `0` when everything passes, `1` for comparison failures, `2` for setup or config errors and `130` on interruption. Every run writes an offline HTML report you can upload as a CI artifact.

::: warning Baselines are per platform
Baselines are stored separately for each OS and architecture, for example `linux-x64`. Approve them on the same environment your CI uses. There is also a Node API (`project.visual`) for custom pipelines.
:::

### Canvas screenshots

The canvas toolbar has a **Screenshot** menu: capture selected or all frames as PNG or WebP at 1x, 2x or 3x, with matrix cells captured using their own props. Files land in `.histoire/screenshots/` and recent captures offer **Copy path**. A guided setup finds Playwright and an installed Chrome or Edge, or tells you what to install, and `histoire screenshot-setup` checks it from the terminal.

Also in this release: an automatic Tailwind design-system story, the `catalog` project story and variant meta, and a progressive screenshot browser setup.

## Embeds and the SDK

Histoire is no longer only a place you open in a tab. You can drop a live story into your own app, docs site or design tool, and drive Histoire from code.

### Embed a variant or story

Right-click a variant or canvas frame and choose **Embed this variant**, or right-click a story and choose **Embed this story**. The canvas toolbar has an **Embed** menu too. The dialog generates a snippet in the format you pick:

- **Iframe**: a plain `<iframe>`, no SDK needed.
- **JavaScript**: a snippet using `@histoire/sdk`.
- **Vue**: a complete component using `@histoire/vue`.

Choose which panels go with the canvas (**Controls**, **Docs**, **Source** and **Events**), set a height, then **Copy** or **Open embed**. Embeds start from the story's authored state, so your local edits, zoom and viewport never leak into them.

![The embed dialog with iframe, JavaScript and Vue formats](/blog/since-beta-1/embed-dialog.png)

```html
<iframe
  src="https://books.example.com/stories/__embed.html?view=embed&storyId=buttons&variantId=primary&panels=controls"
  title="Primary button"
  loading="lazy"
  style="width:100%;height:600px;border:0"
></iframe>
```

Embedding is off by default. Turn it on and list the parent origins that may frame your book:

```ts
export default defineConfig({
  embed: {
    enabled: true,
    allowedOrigins: ['https://app.example.com'],
  },
})
```

Embeds also work on deployed static books. See [Embed Histoire](/guide/embedding) for the deployment headers.

### The browser SDK

`@histoire/sdk` connects to a running dev server or a deployed book and gives you a session you can script:

```ts
import { createHistoireSession } from '@histoire/sdk'

const session = createHistoireSession({ url: 'https://books.example.com/stories/' })
await session.connect()

const stories = await session.catalog.list()
await session.selection.select({ storyId: stories[0].id })

const explorer = session.mount(document.querySelector('#book')!, { surface: 'explorer' })
await explorer.ready
```

A session shares selection, settings, state and event history across everything you mount. You can:

- mount a whole **explorer**, or compose independent surfaces: `preview`, `tree`, `search`, `toolbar`, `controls`, `docs`, `source`, `events` and `tests`
- read the **catalog**, search results, docs and raw source without mounting a story
- **patch state** and update viewport, theme, text direction and globals live
- subscribe to runtime **events**, inspect a rendered variant, and run story **tests**
- open typed **channels** to exchange your own messages with story code

### Native Vue panels

`@histoire/vue` wraps the SDK in components. `HistoireProvider` owns the session lifecycle and `HistoireEmbed` renders a scoped explorer, so you can build Histoire's panels right into a Vue application:

```vue
<HistoireProvider :session="session" style="width:100%;height:600px">
  <HistoireEmbed scope="story" :panels="['controls']" />
</HistoireProvider>
```

### The Node SDK

`histoire/node` manages a project without owning the process, which makes Histoire easy to embed in your own tooling. Create a project, then start a dev server, mount it on your own HTTP server as middleware, build, run story tests, capture deterministic PNGs and inspect rendered variants:

```ts
import { createHistoireProject } from 'histoire/node'

const project = await createHistoireProject({ root: '/absolute/path/to/project' })
const dev = await project.startDev({ port: 6006 })
```

Read the [browser SDK](/reference/sdk) and [Node SDK](/reference/node-sdk) references for the full API. Devframe inspection and Vue DevTools integration are also new, for live debugging of a mounted story.

Since `beta.6`, `@histoire/plugin-kit` exposes a frame inspection handle, and the built-in Inspection tab moved to an example plugin (a breaking change for anything that relied on the built-in tab).

## Plugins and marketplace

Histoire now has a real plugin system. Plugins can add canvas overlays and tools, custom views, panes, inspector tabs and panel actions, and run code inside story frames. Manage them from **Settings > Plugins**, or open the **marketplace** to discover more without leaving the workbench.

![Plugins settings page with installed plugins](/blog/since-beta-1/plugins.png)

![The plugin marketplace](/blog/since-beta-1/marketplace.png)

The marketplace catalog refreshes independently of Histoire releases, so new plugins show up without upgrading. Official plugins:

| Plugin | What it does |
| --- | --- |
| `@histoire/plugin-a11y` | axe-core audits in the inspector, a project-wide results pane and optional story tests |
| `@histoire/plugin-designs` | Figma, Penpot, Sketch, image and iframe designs beside stories, with overlay and split comparison on the canvas |
| `@histoire/plugin-vue` | Vue 3 story collection and rendering |
| `@histoire/plugin-vue-devtools` | Vue DevTools for story frames in development |
| `@histoire/plugin-nuxt` | Nuxt 3 and 4 configuration, modules and auto-imports |
| `@histoire/plugin-quasar` | Quasar CLI configuration, styles and boot files |
| `@histoire/plugin-svelte` | Svelte 4 and 5, SvelteKit 2 and 3 |
| `@histoire/plugin-react` | React 18 and 19 stories |
| `@histoire/plugin-percy` | Send snapshots to Percy during static builds |
| `@histoire/plugin-screenshot` | Save variant screenshots during builds |

![The accessibility inspector tab listing axe-core violations](/blog/since-beta-1/a11y.png)

Want to build your own? Read the [workbench plugin guide](/guide/plugins/workbench) and publish with the `histoire-plugin` npm keyword to appear in the marketplace.

## A new CLI and dev console

The command line moved to a new `@histoire/cli` package, and `histoire dev` now opens an interactive **dev console** in your terminal. A zap banner greets you on startup, and logs scroll above a status panel that shows the workbench address, startup progress, story and variant counts and test activity, with one-key shortcuts below it.

![The startup banner and the dev console panel](/blog/since-beta-1/cli-banner.png)

Press a key to dive in without leaving the terminal:

| Key | Action |
| --- | --- |
| <kbd>o</kbd> / <kbd>y</kbd> | Open the workbench / copy its address |
| <kbd>r</kbd> / <kbd>R</kbd> | Restart / fresh restart (ignores the cached catalog and re-optimizes dependencies) |
| <kbd>p</kbd> | Browse stories and variants, search them and open one in the workbench |
| <kbd>t</kbd> | Run story tests, see [Terminal tests](/guide/testing#terminal-tests) |
| <kbd>i</kbd> | Session info: versions, root, config, addresses and MCP state |
| <kbd>l</kbd> / <kbd>e</kbd> | Browse logs / show the latest error |
| <kbd>n</kbd> | HTTP requests through the workbench address |
| <kbd>?</kbd> | Help |

![Browsing stories and variants from the terminal](/blog/since-beta-1/cli-stories.png)

Every full-screen view scrolls, searches with <kbd>/</kbd> and copies entries with <kbd>y</kbd>. In session info, <kbd>r</kbd> shows a QR code for a network address, which is handy for testing on a phone with `--host`.

![The request log](/blog/since-beta-1/cli-requests.png)

The console starts automatically in an interactive terminal. In CI, in a small terminal or when stdin is piped, Histoire falls back to plain output, and you can choose the mode with `--tui`, `--no-tui` or `HISTOIRE_TUI`. Plain mode still understands commands such as `restart`, `open` and `tests`. See [Dev console](/guide/getting-started#dev-console) for all the details.

### Dev server

- `histoire dev` now runs behind a **public dev proxy**. When your config changes, the runtime restarts behind the same address.
- A redesigned **startup screen** shows what is happening with animated states and a restart action, instead of a blank page while the project loads.
- `server.port` and `server.host` from your config are honored.
- Your project's MSW service worker is served automatically.

## Performance and polish

- Faster sandbox boot, a dependency optimizer cache and bundled browser runtimes.
- A canvas startup coordinator and variant virtualization make switching stories snappier, with fewer re-renders.
- Plus 139 fixes across the canvas, dev server, Vue integration, controls and CI.

## Try it

```sh
pnpm add -D histoire@beta @histoire/plugin-vue@beta
```

Read the full [changelog](https://github.com/histoire-dev/histoire/blob/main/CHANGELOG.md), explore the [live demo](/demo/), and tell us what you think on [GitHub](https://github.com/histoire-dev/histoire/issues). Thank you to everyone who reported issues and contributed to this release.
