# Visual testing

Visual tests capture story variants and compare them with approved images, locally or in CI. Install Playwright and Chromium, then enable visual testing in your Histoire config.

```bash
pnpm add -D playwright
pnpm exec playwright install chromium
```

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  visual: {},
})
```

Each renderable variant becomes a visual case. The default `desktop-light` profile uses 1024 × 640 CSS pixels at 1× scale, with a light theme, white background, and left-to-right text.
Run `histoire visual --update --all` once to approve the first baselines, then commit `.histoire-visual/`.

## Capture profiles

Profiles define reproducible rendering independently from workbench theme, zoom, pan, edited props, and viewport preferences.

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  visual: {
    baselineDir: '.histoire-visual',
    baselineRef: 'main',
    profiles: [
      { id: 'desktop-light', width: 1024, height: 640, colorScheme: 'light' },
      { id: 'desktop-dark', width: 1024, height: 640, colorScheme: 'dark' },
    ],
    exclude: ['**/Unstable.story.vue'],
    threshold: 0.1,
    maxDiffPixelRatio: 0,
    includeAA: false,
  },
})
```

Give each profile a unique ID. Set `colorScheme` to `light` (the default) or `dark`. You can also set `deviceScaleFactor` (1–3), `backgroundColor`, `textDirection`, and scalar `globals`. Set `globals` to replace the project defaults, or omit it to inherit them. Use at least one profile and valid viewport sizes. A story that sets `layout.width` or `layout.height` is captured at that size in every profile; its `padding` is never part of the image.

`threshold` controls per-pixel color sensitivity. `maxDiffPixelRatio` sets the allowed fraction of differing pixels, from 0 to 1. By default, Histoire accepts zero differences after anti-aliasing detection.

If the capture specification changes but the pixels still match, the comparison passes, and Histoire can refresh the working-tree baseline to match the new specification, including its PNG. A changed specification with different pixels or dimensions requires a new approved baseline.

Captures wait for the selected variant, fonts, and two equal consecutive images. Histoire disables animations and transitions, reduces motion, and fixes the locale to `en-US` and the time zone to UTC. Your stories must provide stable dates, random values, network data, and loading states, because Histoire does not rewrite application clocks or responses.

## Review in the workbench

Open Tests and choose **Visual**. Select a profile and a baseline source, then choose **Run**.

**Run** captures only the comparisons that need it: those never captured, stale, errored, or cancelled. A comparison is stale when its source, case, profile, baseline, or comparison policy changed. Valid passing and awaiting-review results are reused. Open the menu next to **Run** and choose **Run all** to capture every selected comparison again. **Run again** on a result row or in the image viewer recaptures only that case and profile against its original baseline source.

**Changes** lists missing baselines, changed images, incompatible captures, and errors. **All** also lists passing results.

Select a result to compare the baseline and the current capture side by side, view the diff, or use the opacity overlay. Images with matching dimensions share zoom and pan. **Create baseline** and **Approve baseline** save the captured image. Select several results to approve them together. Failed saves stay selected.

Approval shows **Saving baseline** immediately, then **Approved** once the baseline and its recovery evidence are saved. Bulk results update one by one. Offline reports rebuild separately, and a report failure never undoes a saved baseline.

The frame menu **Compare to main** reads approved images from the configured Git ref. Histoire resolves the ref once to a commit SHA and never checks out, fetches, or builds, so fetch or create a missing ref yourself. Approval always writes working-tree baselines, even when the comparison used committed images.

![Reviewing a visual change in the workbench diff view, with Approve baseline ready](/blog/since-beta-1/visual-review.png)

To remove a saved Matrix case, use **Remove saved case**. Removing the definition keeps its baseline files, and Histoire never prunes baselines automatically.

### Results across restarts

Each finished comparison is saved immediately in the ignored `.histoire/visual/` directory, with its PNGs and source fingerprints. The workbench restores the latest results when the dev catalog is ready, without taking screenshots. Unfinished jobs never appear as passing. Switching the profile or baseline selector shows cached results without starting captures.

A restored result can be approved after Histoire checks its source dependencies, case and profile, retained PNG digests, and working baseline revision. If an input changed or cannot be verified, the result is marked **Stale**: you can still review its images, but you must rerun that case before approving. Git comparisons keep the original commit SHA, so a moved or unavailable ref also requires a rerun. Results that depend on external resources need a fresh comparison after recovery.

Deleting `.histoire/visual/` clears temporary results, reports, and locks, so stop active visual operations first. Saved Matrix definitions and approved baselines stay in `.histoire-visual/` (or your configured baseline directory).

## CLI and CI

```bash
histoire visual
histoire visual --baseline-ref main
histoire visual --incremental
histoire visual --story button --variant primary
histoire visual --case <case-id> --profile desktop-light
histoire visual --update --case <case-id>
histoire visual --update --all
```

Filters are exact IDs and combine by intersection. `--variant` requires `--story`. Unknown IDs and empty selections fail. `--update` requires explicit case/story/profile filter or `--all`. `--incremental` captures only comparisons without valid results in `.histoire/visual/`, like workbench **Run**; reused results awaiting review still fail the command.

The CLI starts an ephemeral loopback dev server with MCP and agent services disabled, awaits catalog readiness, and uses same capture/comparison lane as workbench. It shuts down owned resources afterward. Static-book execution is unsupported.

The CLI exits with `0` for passing or explicitly approved captures, `1` for comparison or capture failures, `2` for setup, config, ref, or filter errors, and `130` for interruption. A comparison with `--baseline-ref` reads committed baselines without the automatic working-tree refresh. `--update` writes approved baselines to the working tree. Review and commit those files separately.

Commit `.histoire-visual/cases`, baseline metadata, and referenced images after review. Reports stay ignored in `.histoire/visual/runs/<run-id>/`; command prints JSON and HTML paths. An `--incremental` run that captures nothing writes no report. Upload entire run directory, including `images`, using an always-running CI artifact step. HTML review works offline and is read-only.

Baselines are separated by OS/architecture, such as `linux-x64`. macOS approval does not replace Linux CI baseline. Use same OS distribution, fonts, Playwright lockfile, and Chromium build when creating and comparing CI baselines. Chromium version differences appear as warnings. Browser upgrades can require reviewed baseline updates.

Set `browser: { source: 'headless-shell' }` to use Playwright's pinned headless Chromium. When upgrading the browser, recreate baselines in the same environment your CI uses. In comparison-only CI, pass `--baseline-ref <ref>` to compare with committed images without refreshing working-tree baselines.

Write conflicts fail without overwriting another writer's metadata. An abandoned lock under `.histoire/visual/locks` requires removing exact lock only after confirming writer process has exited.

## Node API

```ts [visual.ts]
const project = await createHistoireProject({ root: projectRoot })
try {
  const server = await project.startDev({ port: 0, mcp: false, agents: false })
  await server.ready
  const cases = await project.visual.listCases()
  const run = await project.visual.run({ caseId: cases[0].id })
  // After reviewing retained result:
  await project.visual.approve({ runId: run.id, resultIds: [run.results[0].id] })
}
finally {
  await project.close()
}
```

`run` accepts `storyId`, `variantId`, `caseId`, `profileId`, `baselineRef`, and `signal`. Results are detached, immutable observations. Approval requires same live project/source and successful completed capture; retained report alone does not authorize writes after runtime retirement.
