# Marketplace manifest

`package.json#histoire.marketplace` supplies public JSON metadata for browsing, options and migrations. It is independent of the runtime `Plugin.metadata` object. Include `histoire-plugin` in npm `keywords` for community discovery.

::: info See also
[Publish to the marketplace](../guide/plugins/development.md#publish-to-the-marketplace) for an example, and [Plugin marketplace](../guide/plugins/marketplace.md) for how users install plugins.
:::

## Fields {#fields}

Required fields:

- `displayName: string`: nonempty, at most 40 characters.
- `summary: string`: nonempty, at most 160 characters.
- `category`: `testing | design | inspection | frameworks | data`.
- `monogram: string`: nonempty fallback tile text.
- `tint`: `green | violet | blue | amber | rose | sky | slate`.
- `config.import: string`: JavaScript identifier naming a factory exported from the package root.

Optional fields:

- `frameworks: string[]`: supported framework identifiers; omitted/empty means any.
- `requires: Record<string, string>`: package version requirements, intersected with registry peer dependencies for compatibility. Optional peers are checked only when installed.
- `logoUrl: string`: HTTPS logo URL.
- `adds: Array<{ kind, text: string, contribution?: string }>`: advertised contributions. `kind` is `rail-pane | inspector-tab | toolbar-tool | story-tests | cli-command | settings-section | canvas-view`. `contribution` names the live registration's local id, with no namespace, colon or whitespace. Invalid relations are dropped with a diagnostic while keeping the description. The tour matches exact local ids within the declared kind; legacy first-of-kind fallback requires a single registration of that kind owned by the plugin.
- `access: string[]`: `story-frames | story-dom | network | filesystem | child-process`. Descriptive metadata, not enforced permissions.
- `config.options: MarketplaceOption[]`: fields in display order; described below.
- `recommend: Array<{ dependency: string, reason: string } | { missing: true, reason: string }>`: dependency-presence or missing-category signals for Discover. `missing` matches when no installed plugin has this entry's category; installed entries are excluded from recommendations.
- `collections: string[]`: collection identifiers. Discover exposes `visual-testing` (Visual testing), `design-handoff` (Design handoff), `inspection` (Inspection) and `data-mocks` (Data & mocks). Other ids can be filtered but do not create a Discover row.
- `releaseNotes: Array<{ kind: 'breaking' | 'feature' | 'fix', text: string, code?: string[] }>`: notes for this package version, displayed without executing code.
- `migrations: Array<{ from: string, ops: MigrationOp[] }>`: installed-version range and nonempty list of ordered option edits.

All descriptive strings are bounded to 500 characters unless a smaller limit is stated. Optional JSON default/value strings may be empty. Unknown fields are dropped with diagnostics. Invalid required fields reject the whole manifest; invalid optional array members are independently dropped. A malformed migration is dropped atomically. No registry field can grant Official status.

## Bundled official releases {#bundled-official-releases}

Histoire's bundled official release history supplies version-specific requirements, frameworks, release notes, and migrations for offline use. To see which releases the Marketplace offers for your project, see [official release history](../guide/plugins/marketplace.md#official-release-history).

## Option fields {#option-fields}

Each option has `key`, `label`, optional `description` and optional `when: Record<string, HistoireJsonValue>`. Every condition must reference another declared option with a valid literal value; all conditions must match for the field to show.

`key` is a dot path made of JavaScript identifiers. `__proto__`, `prototype` and `constructor` segments are forbidden. Duplicate and overlapping paths are dropped. Generated config nests dot paths and emits only values different from declared defaults.

Supported variants:

```ts
type MarketplaceOption = {
  key: string
  label: string
  description?: string
  when?: Record<string, HistoireJsonValue>
} & (
  | { type: 'boolean', default?: boolean }
  | { type: 'string', default?: string }
  | { type: 'string-list', default?: string[] }
  | {
    type: 'enum'
    display?: 'select' | 'segmented'
    choices: Array<{ value: string, label: string }>
    default?: string
  }
)
```

Enum choices must be nonempty and have distinct string values. A supplied enum default must match a choice. Defaults must have the control's declared type.

## Declarative migrations {#declarative-migrations}

```ts
type MigrationOp =
  | { op: 'rename-option', from: string, to: string }
  | { op: 'remove-option', path: string }
  | { op: 'set-option', path: string, value: HistoireJsonValue }
```

Paths follow the same safe dot-path rules as options. `value` must be finite JSON with safe object keys. Migrations affect only the first object argument of one enabled, imported factory call. Unrelated properties and source remain intact. Missing rename sources are ignored; a destination with a different value, overlapping rename paths, computed affected values or unsupported calls makes the migration manual. `set-option` can add an absent property. No migration executes plugin code.

For updates, Histoire selects releases in `(installed, target]`, sorts ascending, and selects each migration whose `from` matches the original installed version. Operations keep release/declaration order. Equal-version changes and downgrades select no operations. The update dialog can disable migrations; pins do not run them.

With community disabled, official metadata contains only the bundled current release, so intervening historical notes/operations are unavailable. The current version evaluator handles comparator, union, caret, tilde, wildcard, hyphen and prerelease ranges; full `node-semver` syntax parity is not claimed.
