# Getting started with Histoire

Use Node.js **22.12 or later** and [Vite](https://vitejs.dev) **7 or 8**. Check your framework's Node.js requirements as well.

Choose your framework to install Histoire and write your first story.

- [Vue 3](./vue3/getting-started.md), including Nuxt and Quasar
- [React](./react/getting-started.md)
- [Svelte](./svelte3/getting-started.md), including SvelteKit

[Learn what you can build with Histoire](./index.md).

<div class="demo-links-box border-green-200 dark:border-green-900">
  <img src="/vue.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="vue3" />
</div>

<div class="demo-links-box border-orange-200 dark:border-orange-900">
  <img src="/svelte.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="svelte3" />
</div>

## Coding agent skills

The `histoire` package includes skills for project setup (`histoire`), story tests and mocks (`histoire-testing`), and browser inspection (`histoire-mcp`). The Vue, React, Svelte, Nuxt and Quasar plugins each ship their own skill, such as `histoire-vue` in `@histoire/plugin-vue`.

After installing your packages, run [Skills CLI](https://github.com/vercel-labs/skills) from the project root to discover skills from installed dependencies:

```sh
npx skills sync
```

You can also read a skill directly, for example `node_modules/histoire/skills/histoire-testing/SKILL.md`.

## Supported frameworks

| Framework | Version | Story support | Generated source | Automatic docs |
| --------- | -------- | ------- | ------------ | ---- |
| [Vue →](./vue3/getting-started.md) | `3.5.26+` | ✅ | ✅ | ✅ |
| [Svelte →](./svelte3/getting-started.md) | `4 / 5` | ✅ | - | 🏗️ |
| Solid | - | - | - | - |
| Angular | - | - | - | - |
| [React →](./react/getting-started.md) | `18 / 19` | ✅ | - | - |

Story support includes story discovery, rendering, built-in controls, synchronized custom controls, and static source. Generated source reflects the current state and can be copied. Automatic docs generate documentation and controls from component definitions.

Nuxt **3 / 4** uses `@histoire/plugin-nuxt` alongside the Vue plugin. SvelteKit **2 / 3** uses the Svelte plugin.

Vite 7 and 8 are both supported. Use a framework Vite plugin compatible with your project's Vite version.

## Explore the workbench

<a href="/demo/" target="_self">Open the demo</a> to browse stories, select variants, edit props, read docs, and inspect generated source. The demo is a static book. To try project tests, comments, canvas screenshots, or MCP activity, run a development server.

After installing, start with [workbench layout](./ui-shell.md), [navigation and search](./ui-navigation.md), [the inspector](./ui-inspector.md), and [props matrix](./ui-matrix.md).

## Next steps

- [Write stories](./vue3/stories.md) and add [controls](./vue3/controls.md) (Vue 3 shown; React and Svelte have matching pages).
- [Configure Histoire](./config.md).
- [Run story tests](./testing.md) and the [dev console](./dev-console.md).
- [Deploy the book](./deploy-node.md) or build it statically with `histoire build`.

## Community

If you have questions or need help, reach out to the community at [Discord](https://discord.gg/KpCnT72rJk) and [GitHub Discussions](https://github.com/histoire-dev/histoire/discussions).
