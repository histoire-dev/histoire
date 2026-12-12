---
name: histoire-vue
description: Author or repair Histoire Vue 3 stories (.story.vue), variants, controls, events, documentation, providers and wrappers with @histoire/plugin-vue.
---

# Vue stories

Register `HstVue()` from `@histoire/plugin-vue` in Histoire config. Inspect the component's props, emits and slots, then follow nearby story conventions. Use the globally registered `Story`, `Variant` and `Hst*` components.

In `Button.story.vue`, replace the native button below with the actual component and its public bindings:

```vue
<script setup lang="ts">
import { logEvent } from 'histoire/client'
import { ref } from 'vue'

const disabled = ref(false)
</script>

<template>
  <Story title="Button">
    <Variant title="Interactive">
      <button type="button" :disabled="disabled" @click="logEvent('Save', $event)">
        Save
      </button>
      <template #controls>
        <HstCheckbox v-model="disabled" title="Disabled" />
      </template>
    </Variant>
  </Story>
</template>
```

- For one simple example, place content directly inside `Story`. Use named variants for distinct scenarios. Keep fixed edge cases independent of interactive controls by placing the control slot on the interactive variant and passing literal props in the other variants. Put shared `#controls` on `Story` and overrides on individual variants.
- Share serializable refs or reactive fields from script setup. Keep component instances local. Use `markRaw()` to exclude other top-level objects from synchronization.
- Use `logEvent` inside event handlers to record actual payloads. Add `Button.story.md` for docs or a `<docs lang="md">` block. Sibling Markdown takes precedence.

## Providers and layout

Point `setupFile` at a module exporting `setupVue3 = defineSetupVue3(...)` using `defineSetupVue3` from `@histoire/plugin-vue`. Its callback receives `{ app, addWrapper }`. Install dependencies needed during collection or story setup via `app.use()` or `app.provide()`. Wrappers only surround rendered content.

Pass a component rendering its default slot to `addWrapper(Wrapper)`. Providers also wrap custom controls. Use `addWrapper(Layout, { controls: false })` for canvas-only layout.

Open the story, toggle the control, confirm the component responds and inspect emitted events. If setup fails only during collection, check for providers hidden inside wrappers or browser-only code at import time.
