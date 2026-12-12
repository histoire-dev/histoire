---
name: histoire-svelte
description: Write or fix Histoire .story.svelte files for Svelte 4, Svelte 5 and SvelteKit, including injected Hst components, controls and setup.
---

# Svelte stories

Register `HstSvelte()` from `@histoire/plugin-svelte` in Histoire config. Keep existing Svelte or SvelteKit Vite setup. Histoire supplies the `Hst` prop during collection and rendering.

In a Svelte 5 project, keep the story itself in legacy mode even when its child uses runes. Alias the imported type so the compiler sees only one declaration named `Hst`. Use a simple top-level `let` in the instance script for each shared field. In Svelte 5, use a direct `bind:` target so Histoire can identify the field. Keep DOM refs and unrelated locals outside shared state. Adapt `Button.story.svelte` to render the real component:

```svelte
<script lang="ts">
  import type { Hst as HistoireComponents } from '@histoire/plugin-svelte'

  export let Hst: HistoireComponents
  let disabled = false
</script>

<Hst.Story title="Button">
  <Hst.Variant title="Interactive">
    <button type="button" {disabled}>Save</button>
    <svelte:fragment slot="controls">
      <Hst.Checkbox bind:value={disabled} title="Disabled" />
    </svelte:fragment>
  </Hst.Variant>
</Hst.Story>
```

In JavaScript, omit the type import and declare `export let Hst`. Keep `Hst.Story` at the template root. Omit `Hst.Variant` for a single implicit scenario. Place the controls fragment directly under `Hst.Story` for shared defaults or on a variant to override them.

Bind built-in controls with `bind:value`. A native checkbox uses `bind:checked`. Keep serializable values shared between controls and canvas in story variables.

For shared setup, set `setupFile` and import `defineSetupSvelte` from the plugin. Export the matching `setupSvelte4` or `setupSvelte5` callback. Verify both directions in the workbench. A panel edit must update the rendered component, and a canvas edit to the same field must update the control. If collection fails, check the exported prop and root component before changing Vite config.
