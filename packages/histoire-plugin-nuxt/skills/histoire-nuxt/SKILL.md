---
name: histoire-nuxt
description: Integrate Histoire with Nuxt 3 or 4 using @histoire/plugin-nuxt. Diagnose auto-imports, Nuxt UI, plugin startup and useFetch or $fetch fixtures in Vue stories.
---

# Nuxt story environment

Install `histoire`, `@histoire/plugin-vue` and `@histoire/plugin-nuxt` in the Nuxt app. Merge both plugins into `histoire.config.ts`:

```ts
import { HstNuxt } from '@histoire/plugin-nuxt'
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  plugins: [HstVue(), HstNuxt()],
  setupFile: './histoire.setup.ts',
})
```

Use the actual setup path or omit it when unused. Author normal Vue `.story.vue` files. Histoire generates Nuxt files in `.histoire/nuxt` separately from `.nuxt`. Keep generated files out of git.

## Reproduce startup dependencies

- Nuxt plugins, modules, CSS, runtime config and auto-imports run for story apps. Check this integration before manually registering components. With Nuxt UI installed, `UApp` already wraps stories. Set `HstNuxt({ uiApp: false })` only when supplying a replacement.
- Nitro routes are unavailable. For browser `$fetch` and `useFetch`, install `msw` and put defaults at the top level of the setup file so plugin startup requests also resolve:

```ts
import { mockNetworkDefaults } from 'histoire/network'
import { http, HttpResponse } from 'msw'

mockNetworkDefaults(http.get('/api/session', () => HttpResponse.json({ user: null })))
```

- Match the actual endpoint and response contract. Use `mockNetwork` from `histoire/network` in variant `setupApp` for later requests. Check first mount as well as switching variants.
- If background work interferes, exclude only the identified plugin with e.g. `HstNuxt({ excludePlugins: ['/app/plugins/analytics.client.ts'] })`. Strings match path fragments. Check the actual plugin path under the configured Nuxt source directory. Use a regular expression anchored to the filename for a suffix match. For module-level options, scope changes with `process.env.HISTOIRE` in Nuxt config.

Verify the story with the real auto-imported component and inspect startup requests without relying on a separate Nuxt dev server.
