# Migrating to 1.0 <Badge type="tip" text="1.0-beta.2+" />

This page covers upgrading a project from `1.0.0-beta.1` or earlier to the latest 1.0 beta. See the [release post](/blog/since-beta-1) for everything that is new.

![The new Histoire workbench](/blog/since-beta-1/workbench.png)

## Requirements

| Tool | Version |
| --- | --- |
| Node.js | `22.12` or newer |
| Vite | `7` or `8` |
| Vitest (only for story tests) | `4.1.10` or newer, or `5.1.1` or newer |

Update Histoire and its packages together:

```bash
pnpm add -D histoire@latest @histoire/plugin-vue@latest
```

Use the matching `@histoire/plugin-*` package for your framework, and keep all `@histoire/*` packages on the same version.

## Story tests need Vitest

Story tests and `histoire test` run in a browser iframe with your project's Vitest installation. Histoire never installs it for you:

```bash
pnpm add -D vitest @vitest/browser-playwright playwright
```

Keep `vitest` and `@vitest/browser-playwright` on the same version. See [Browser tests](./testing.md#install-vitest-browser-runtime).

## Stories render in an iframe

Every variant now renders in its own sandbox document, with real `vi.mock` support.

- Remove the `iframe: false` layout option. It is deprecated and no longer read.
- In tests, use the `canvas` that `onTest` provides.
- In story code, use the story iframe's own `window` and `document`.

```diff
- :layout="{ type: 'single', iframe: false }"
+ :layout="{ type: 'single' }"
```

See [Migrating from integrated rendering](./testing.md#migrating-from-integrated-rendering) and [State ownership](./testing.md#state-ownership).

## Removed APIs

The legacy grid sandbox and APIs deprecated since 0.x are gone. Grid arrangement on the canvas and `layout.type: 'grid'` still work.

| Removed | Use instead |
| --- | --- |
| `grid` embed and SDK surface, `HistoireVariantGrid` | Mount a `preview` surface or an `explorer` and pick the Grid arrangement. See [Embed Histoire](./embedding.md). |
| `hstEvent` | `logEvent` |
| `sandboxDarkClass` | [`theme.darkClass`](../reference/config.md) |
| `StoryLayout.iframe` | Nothing. Stories always render in an iframe. |
| `comments.file` | Comments are stored by Histoire. See [Local storage](./ui-comments.md#local-storage). |
| Legacy workbench UI and its legacy stores | The redesigned workbench |

Search your project for these names after upgrading. TypeScript reports removed types and exports.

## Built output

`histoire preview` refuses output built without capture metadata. Run `histoire build` again after upgrading.

## Plugins

Plugins are now discovered and installed from **Settings › Plugins**. Existing plugins configured in `histoire.config.ts` keep working. See the [plugin guide](./plugins/official.md) and [marketplace](./plugins/marketplace.md).

## Verify the upgrade

1. Run `histoire dev` and open the workbench. See [Workbench layout](./ui-shell.md).
2. Run `histoire test` if you use story tests.
3. Run `histoire build` and `histoire preview`.
4. Enable [visual testing](./visual-testing.md) when you want image comparisons in CI.

See [Troubleshooting](./troubleshooting.md) when something fails.
