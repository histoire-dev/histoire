# Plugin development

Write a plugin to customize how Histoire collects and builds stories or to add workbench features.

::: warning
The plugin API is still evolving.
:::

Create an npm package that exports a named plugin factory.

```json [package.json]
{
  "name": "my-histoire-plugin",
  "version": "0.1.0",
  "description": "Histoire plugin",
  "license": "MIT",
  "publishConfig": {
    "access": "public"
  },
  "type": "module",
  "exports": {
    ".": "./dist/index.js",
    "./*": "./*"
  },
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "rimraf dist && tsc -d",
    "watch": "tsc -d -w --sourceMap"
  },
  "dependencies": {
    "defu": "^6.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "histoire": "latest",
    "rimraf": "^3.0.0",
    "typescript": "^5.4.4"
  },
  "peerDependencies": {
    "histoire": ">=1.0.0-beta.1"
  }
}
```

Declare your supported Histoire range in `peerDependencies`. Include Histoire in `devDependencies` so you can build and test the plugin locally.

Compile the package with TypeScript or your usual bundler, outputting ESM and declarations to `dist`.

Export the plugin factory from `src/index.ts`.

```ts [src/index.ts]
import type { Plugin } from 'histoire'
import { defu } from 'defu'

export interface MyPluginOptions {
  // Options here
}

const defaultOptions: MyPluginOptions = {
  // Default values here
}

export function MyHistoirePlugin(options: MyPluginOptions = {}): Plugin {
  const finalOptions: MyPluginOptions = defu(options, defaultOptions)
  return {
    name: 'my-histoire-plugin',

    // Use the Histoire Plugin API here!
  }
}
```

Register the factory in the project's Histoire config.

```js [histoire.config.js]
import { defineConfig } from 'histoire'
import { MyHistoirePlugin } from 'my-histoire-plugin'

export default defineConfig({
  plugins: [
    MyHistoirePlugin({
      // Options here
    }),
  ],
})
```

To add UI to the workbench or code to story frames, give the plugin a `workbench` descriptor: see [Workbench plugins](./workbench.md).

## Using Node hooks

Node hooks run in the Histoire process. The [plugin API reference](../../reference/plugin-api.md#node-hooks) lists all of them. These are the common ones.

### Extending Vite configuration

Use `viteConfig` when an integration must change Vite options before Vite resolves its plugins. It receives the merged Vite config and a context containing Histoire `mode`, `isServer`, `browserRuntime`, and `collecting`. Return a partial Vite config to merge, or nothing to leave it unchanged. The hook also runs for collection and test runtimes, so restrict interactive tools to the intended environment.

```ts [src/index.ts]
export function MyPlugin(): Plugin {
  return {
    name: 'my-plugin',
    viteConfig(_config, context) {
      if (context.mode !== 'dev' || context.isServer || context.browserRuntime) return
      return { define: { __MY_FEATURE__: 'true' } }
    },
  }
}
```

### Vue framework integrations

A plugin integrating a Vue framework (like `@histoire/plugin-nuxt` or `@histoire/plugin-quasar`) usually:

1. Returns the framework's Vite config from `defaultConfig` (`vite` option), dropping plugins that only make sense for the framework's own dev server.
2. Returns `setupCode`: modules exporting a `setupVue3` function. They run before the user's setup file, for each story app.
3. Uses the setup API `hooks` to follow the story app lifecycle:

```js [setup-framework.js]
// Module referenced in `setupCode`
export async function setupVue3({ app, hooks, onDarkChange }) {
  const framework = await createFramework(app)

  // Run the user setup file and `setupApp` inside the framework context
  hooks.setRunWithContext(callback => framework.runWithContext(callback))

  hooks.onBeforeMount(() => framework.callHook('beforeMount'))
  hooks.onMounted(() => framework.callHook('mounted'))
  hooks.onCleanup(() => framework.dispose())

  onDarkChange(dark => framework.setDark(dark))
}
```

See [App setup](../vue3/app-setup.md#lifecycle-hooks) for the list of hooks.

### Plugin metadata {#plugin-details}

Plugins may provide public metadata for the Plugins settings page. `name` remains the stable plugin identity; metadata is optional.

```ts [src/index.ts]
import type { Plugin } from 'histoire'

export function myPlugin(): Plugin {
  return {
    name: 'my-plugin',
    metadata: {
      displayName: 'My plugin',
      description: 'Adds tools to the workbench',
      icon: 'puzzle',
      logoUrl: 'https://example.com/logo.svg',
      docsUrl: 'https://example.com/docs',
      repoUrl: 'https://github.com/example/my-plugin',
    },
  }
}
```

`icon` names an offline Histoire glyph. A valid HTTPS `logoUrl` takes precedence; without a logo Histoire uses the icon or the puzzle glyph. A logo that fails to load uses the puzzle glyph. Documentation and repository links accept HTTP or HTTPS URLs. Histoire fills missing description, documentation, and repository details from a matching installed package's `package.json` when available. Metadata is public in development and static builds; never put secrets in it.

## Publish to the marketplace {#publish-to-the-marketplace}

Publish your package to npm with the `histoire-plugin` keyword and a declarative `histoire.marketplace` object. Export the configured factory by name from the package root. Listing metadata never imports your package code, and community entries appear only when users enable community plugins. Publishing under `@histoire/` alone does not grant Official status: the package must also be listed in Histoire's curated official catalog.

```json [package.json]
{
  "name": "my-histoire-plugin",
  "version": "0.2.0",
  "keywords": ["histoire-plugin"],
  "peerDependencies": { "histoire": ">=1.0.0-beta.1" },
  "histoire": {
    "marketplace": {
      "displayName": "My plugin",
      "summary": "Story checks and a results pane.",
      "category": "testing",
      "monogram": "My",
      "tint": "blue",
      "frameworks": ["vue", "react", "svelte"],
      "requires": { "histoire": ">=1.0.0-beta.1" },
      "adds": [{ "kind": "rail-pane", "text": "Story check results", "contribution": "results" }],
      "access": ["story-dom"],
      "config": {
        "import": "MyHistoirePlugin",
        "options": [
          { "key": "test", "label": "Run story tests", "type": "boolean", "default": false },
          { "key": "level", "label": "Check level", "type": "enum", "choices": [{ "value": "strict", "label": "Strict" }, { "value": "normal", "label": "Normal" }], "default": "normal", "when": { "test": true } },
          { "key": "skip", "label": "Skip selectors", "type": "string-list", "default": [] }
        ]
      },
      "recommend": [{ "dependency": "vitest", "reason": "Vitest detected" }],
      "releaseNotes": [{ "kind": "breaking", "text": "Renamed the report token option.", "code": ["report.token", "report.accessToken"] }],
      "migrations": [{ "from": "<0.2.0", "ops": [{ "op": "rename-option", "from": "report.token", "to": "report.accessToken" }] }]
    }
  }
}
```

Keep the metadata plain JSON and public. Required fields are `displayName`, `summary`, `category`, `monogram`, `tint` and `config.import`. The [manifest reference](../../reference/marketplace-manifest.md) lists every field, enum, limit and validation rule.

Tips:

- Keep declared option defaults equal to the runtime defaults: generated config calls omit values that match them.
- `adds` advertises what the plugin contributes. Set `adds[].contribution` to the local id of the matching registration (such as `results`) so the post-install tour can open it. Metadata never creates a registration.
- To let the tour offer an action for a pane or inspector tab, set `primaryCommand` to a command from the same plugin and register it with `api.commands.add`. Toolbar items use `command`. See [contribution fields](../../reference/plugin-api.md#contribution-fields).
- Write release notes for each published version. Updates show the notes between the installed and target versions.
- Migrations are declarative (`rename-option`, `remove-option`, `set-option`) and never run plugin code. Test the upgrade path from every version range your metadata claims to support.

See [Plugin marketplace](./marketplace.md) for installation, local preferences and recovery behavior.
