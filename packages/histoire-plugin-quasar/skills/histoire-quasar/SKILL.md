---
name: histoire-quasar
description: Configure Histoire for Quasar CLI Vite projects with @histoire/plugin-quasar. Diagnose Quasar styles, aliases, boot files, stores and App Extensions in Vue stories.
---

# Quasar story environment

Identify the app's build system first. For Quasar CLI with `@quasar/app-vite` and `quasar.config`, install `histoire`, `@histoire/plugin-vue` and `@histoire/plugin-quasar`. Merge into `histoire.config.ts`:

```ts
import { HstQuasar } from '@histoire/plugin-quasar'
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  storyMatch: ['src/**/*.story.vue'],
  plugins: [HstVue(), HstQuasar()],
})
```

Adapt the glob to existing story locations. Use normal Vue `.story.vue` stories. For plain Vite projects using `@quasar/vite-plugin`, keep the existing Vite plugin and install Quasar via `app.use(Quasar, options)` in Histoire's `setupVue3`, importing the project's CSS and extras there.

## Diagnose the CLI integration

- Missing aliases or styles? Check generated Vite settings, Sass variables, `extras`, `css` and `framework` options in Quasar config before duplicating them in story setup.
- Missing services? The plugin installs the store from `src/stores/index` and runs client boot files in order. When a project router exists, boots receive a memory router with empty routes. Inspect the first failing boot file. Verify navigation through rendered state since the book URL stays independent.
- Missing App Extension behavior? Check for a warning that the CLI loader is unavailable. Direct config evaluation omits extension additions. Set `setupFile` to a module importing the missing CSS. Register the missing service in `setupVue3` through the same provider or installer as the extension boot file. Leave the existing Quasar installation intact.

Open a story using an actual Quasar widget and its required boot service. Check the widget renders and Quasar Dark follows the workbench theme.
