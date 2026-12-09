# Config codemod <Badge type="tip" text="1.0-beta.2+" />

The workbench uses a Node-only codemod for explicit **Save to project** actions (see [workbench settings](../guide/ui-settings.md#save-to-project)). It edits an existing `histoire.config.ts`, `histoire.config.js`, `.histoire.ts` or `.histoire.js` without changing how config is loaded or merged.

::: warning Internal API
The codemod is not exported from a public entry point. The import path below reaches into the package and may change without notice. Use it for tooling you control, and pin the Histoire version.
:::

```ts
import {
  analyzeConfigPath,
  editConfig,
  writeConfig,
} from 'histoire/dist/node/config/codemod/index.js'

const options = { root: projectRoot }
const analysis = await analyzeConfigPath(file, 'ui.defaultArrange', options)

if (analysis.status === 'editable' || analysis.status === 'absent') {
  const preview = await editConfig(file, [
    { path: 'ui.defaultArrange', value: 'list' },
  ], options)
  // Show preview.code before the user confirms the save.
  await writeConfig(file, preview.code, {
    ...options,
    expectedHash: preview.hash,
  })
}
```

Pass the project root to every file API. Paths outside that root, non-config filenames and symlinks escaping the root are rejected.

## Analyzing a setting {#analyzing-a-setting}

`analyzeConfigPath()` reports `absent`, `editable`, `computed` or `function-only`. Existing settings include a one-based `{ line, column }` location. Refusals identify the construct and the source line, and syntax errors return `computed` with the parser message.

Editable paths are `responsivePresets`, `backgroundPresets`, `theme.defaultColorScheme`, `ui.defaultArrange`, `agents.presets` and `agents.permissions`. Values must be plain JSON, and `undefined` removes a setting. Unknown paths, prototype keys, sparse arrays, functions, cycles and non-finite numbers are rejected.

Agent presets can also be addressed by stable ID, such as `agents.presets[helper].command`, with the optional `id`, `name`, `command`, `args`, `cwd`, `default`, `registryId`, `model` or `effort` fields. A keyed edit must keep the selected ID; replace the whole `agents.presets` collection to change IDs. Agent `env` values are always rejected.

## Supported config shapes {#supported-config-shapes}

Supported exports are object literals, `defineConfig({ … })`, `module.exports = { … }`, one local `const` config binding, and config factories returning a single object literal without control flow. A setting can also follow one local `const` with a literal initializer, and the edit updates that initializer.

Imports, mutable bindings, alias chains, calls, conditionals, template literals, functions, spreads, computed keys and duplicate keys are refused when they affect the selected setting.

Edits keep untouched bytes, including comments, quote style, indentation, line endings and semicolons. Preset arrays with matching labels or IDs in the same order are updated in place; other membership or order changes replace the array literal.

## Previewing and writing {#previewing-and-writing}

- `editConfig()` returns `{ code, changed, hash }` without writing. `hash` describes the original bytes on disk.
- `createConfig(root, patches)` returns `{ file, code }` without writing. TypeScript projects get `histoire.config.ts`; otherwise `type: "module"` selects ESM JavaScript, and CommonJS is the default. Write it with `writeConfig()` and `expectedHash: undefined`.
- `writeConfig()` replaces the file atomically and throws `config changed on disk, reload settings` when the hash no longer matches.
- `configFileHash()` returns the current hash, or `undefined` for an absent file.

Each changed file gets a private backup under `.histoire/config-backup/`. `writeConfig()` returns `{ hash, backup? }`. If config loading then fails, `restoreConfigBackup(file, backup, { root, expectedHash: saved.hash })` restores that backup while protecting later external edits. Call `cleanupConfigBackups(root)` when the dev session closes.
