# Agent guidance

- Keep first-party user-facing UI copy in English. Avoid the word “preview” in visible text, accessible names, titles, status messages, and user-facing errors. Refer to a selected story variant, the canvas, or the action being performed.
- Keep technical identifiers, protocol values, internal cancellation messages, comments, and user-authored story content unchanged when they use “preview”.

## Workbench UI components

- Empty areas in the workbench (no search results, no variant selected, no docs, no events, ...) must use `WorkbenchEmptyState` from `packages/histoire-app/src/app/components/shell/WorkbenchEmptyState.vue` instead of ad-hoc muted paragraphs.
  - `icon`: offline Carbon glyph name (see `packages/histoire-shared/src/icons/icon-names.json`).
  - `title`: short headline, no trailing period.
  - `tone`: `accent` (default) or `neutral`; use `neutral` when emptiness is the normal starting state (nothing run yet).
  - Default slot: optional detail line. `actions` slot: optional follow-up buttons (flat `HstButton` gets accent color).
  - Example: `<WorkbenchEmptyState icon="search" title="No matches">Nothing for <q>{{ query }}</q></WorkbenchEmptyState>`.

- Panel and text loading placeholders must use `WorkbenchLoadingState` from `packages/histoire-app/src/app/components/shell/WorkbenchLoadingState.vue`.
  - `title`: short headline naming operation in progress. Default slot: optional detail.
  - Matches empty-state layout with `HstPulsatingDisc` (see below) and no icon badge background.
  - Keep controls skeletons, canvas loaders, inline button/tab/row indicators, and startup progress screen in their specialized forms.

- Panel failures must use `WorkbenchErrorState` from `packages/histoire-app/src/app/components/shell/WorkbenchErrorState.vue`.
  - `title`: short headline naming failed operation, no trailing period. `icon`: optional offline Carbon glyph; defaults to `error-filled`.
  - Default slot: optional error detail. `actions` slot: optional recovery buttons.
  - Announces failure with `role="alert"`; uses shared state layout and subtle danger badge background.
  - Keep field validation, inline action feedback, and compact canvas error overlays in their specialized forms. Preserve usable content after partial failures.

- Primary call-to-action in panel/tab headers (Run, Stop, ...) must use `WorkbenchPanelAction` from `packages/histoire-app/src/app/components/shell/WorkbenchPanelAction.vue` so every tab CTA shares same size (follows `--histoire-control-height`).
  - `icon`: offline Carbon glyph name. `label`: short visible label. `disabled`: disables action and options trigger.
  - Menus inherit the owning overlay through `BasePopover`; native dialogs call `providePopoverOverlay(dialog)` from `components/base/popover/overlay.ts` with their element ref.
  - Optional `menu` slot (scoped `{ close }`) adds split chevron with options popover; `menuLabel` overrides its accessible name.
  - Example: `<WorkbenchPanelAction icon="play-filled-alt" label="Run" @click="run"><template #menu="{ close }"><MenuItem label="Run all" @click="close()" /></template></WorkbenchPanelAction>`.

- Side panes share one layout so edges line up across tabs and densities (tokens in `packages/histoire-app/src/app/style/density.css`).
  - `WorkbenchPaneHeader` (`title`, default slot for trailing actions): fixed `--histoire-pane-header-height`, so hiding an action never shifts the pane.
  - `WorkbenchPaneToolbar`: filter or section switch row; a button group fills it. Spacing adapts to whether it starts the pane, follows a header, or follows other content.
  - `WorkbenchPaneList`: scrolling list body inset by `--histoire-pane-gutter`, like every other block, so row backgrounds line up with inputs and toolbars.
  - List rows pad their content horizontally by `--histoire-pane-row-inset` and vertically by their density token (e.g. `--histoire-comment-row-padding`); never apply a density token to all four sides, and never pull rows outside the gutter.
  - Never hard-code the gutter (16px) or the row inset (8px).

- Every spinner, busy dot, or "running"/"working" indicator must use `HstPulsatingDisc` from `@histoire/controls/vue` (source: `packages/histoire-controls/src/components/HstPulsatingDisc.vue`). Applies to app (`histoire-app`) and native components (`histoire-vue`).
  - `size`: number (px) or CSS length; default `16`. Color follows `currentColor`.
  - Never add custom spin/rotate keyframes or animate status icons (e.g. `in-progress`) for loading.
  - Exception: thin indeterminate progress bars for long-running operations (e.g. `.histoire-tests-progress[data-running]` in `packages/histoire-vue/src/styles/tests.css`). Don't pair one with a disc in adjacent status text.
  - Inline usage: `<HstPulsatingDisc v-if="running" :size="12" />`; render functions: `h(HstPulsatingDisc, { size: 12 })`.
  - Full panel loading still goes through `WorkbenchLoadingState`, which wraps it.

## Styling

- `packages/histoire-app` uses Tailwind v4 utilities only, with the `htw:` prefix. No Vue `<style>` blocks, `@apply`, or component `.css` files.
- Use theme utilities for public `--histoire-*` tokens. Extend `app/style/theme.css` when adding a token.
- Customize package components through props, variants and class hooks; never reach into their internals with descendant selectors or `:deep()`.
- Remaining CSS/PCSS files must be documented in `plans/tailwind-only/exceptions.md` and listed in `packages/histoire/src/node/__tests__/app-styling-guard.spec.ts`. Imperative document styles need a documented runtime exception.

## Linting

- After routine edits, lint only files you changed. Run `pnpm exec eslint --cache --fix <touched files>` from the repo root. Fix errors (warnings OK). Keep `--cache` even for one file because uncached ESLint deletes the existing cache.
- If the sandbox makes the root cache read-only, add `--cache-location <writable-project-dir>/.eslintcache` to focused or explicitly requested full lint commands. Reuse the same ignored path across runs, e.g. `examples/vue3/.eslintcache` for the Vue 3 example.
- Style rules to remember: braces on every `if`, single quotes, one statement per line, sorted imports.
- Full lint runs at commit, release and in CI. The pre-commit hook (`simple-git-hooks`) and `pnpm release` run `pnpm run lint --quiet` on the whole repo. Let them run without duplicating the check beforehand. Never bypass these gates. Fix any errors. CI runs tests and lint, and `main` requires them to pass.
