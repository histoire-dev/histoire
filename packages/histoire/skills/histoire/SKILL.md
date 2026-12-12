---
name: histoire
description: Set up or debug a Histoire component book, histoire.config.ts, Vite integration, story discovery, shared setup or static builds. Use for project-wide Histoire changes.
---

# Configure Histoire

Start in the package that owns the book. Read its scripts, Histoire config, Vite config and one nearby story. In a monorepo, running from the wrong root can produce a valid but empty book. Prefer existing scripts and the project's package manager.

## Pick the renderer

Install `histoire` and the matching plugin as compatible dev dependencies. Check Node 22.12+ and Vite 7 or 8, including framework requirements. Import each factory from its package and register it in Histoire's `plugins`. Keep Vite transforms in Vite config.

| Project | Package and factory | Story suffix | Authoring skill |
| --- | --- | --- | --- |
| Vue 3 | `@histoire/plugin-vue` / `HstVue()` | `.story.vue` | `histoire-vue` |
| React 18/19 | `@histoire/plugin-react` / `HstReact()` | `.story.tsx`, `.story.jsx` | `histoire-react` |
| Svelte 4/5 or SvelteKit | `@histoire/plugin-svelte` / `HstSvelte()` | `.story.svelte` | `histoire-svelte` |

For Nuxt 3/4 or Quasar CLI (Vite), keep `HstVue()` first and append `HstNuxt()` or `HstQuasar()` from the corresponding plugin. See `histoire-nuxt` or `histoire-quasar` for boot behavior.

Minimal Vue example for `histoire.config.ts`:

```ts
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({ plugins: [HstVue()] })
```

Merge with existing config. Set `setupFile` to a project-relative module for shared CSS, providers and framework setup. Keep variant-only fixtures local. Put Markdown next to the story as `Button.story.md`.

## Verify and diagnose

- Run `pnpm exec histoire dev` and open the printed book URL. Confirm the intended story appears, switch variants and check controls.
- Missing story? Check the root, suffix, renderer registration, explicit `storyMatch` and `storyIgnored` globs. An explicit array replaces plugin defaults. For a Vue and React book restricted to `src`, use `storyMatch: ['src/**/*.story.vue', 'src/**/*.story.tsx', 'src/**/*.story.jsx']` with both renderers and both Vite transforms. Check one file inside and one outside the boundary. For collection errors, inspect failing imports, aliases and setup code before changing discovery.
- Listed but broken? Check the mounted variant's console and requests. Story and controls run in separate documents. Share serializable state and install dependencies in the relevant setup.
- Use `pnpm exec histoire build` for static output. For subpath hosting, check `vite.base` and verify assets and a direct story link under the deployed path.
- For interaction tests and mocks use `histoire-testing`. For catalog queries, browser inspection and screenshots use `histoire-mcp`.
