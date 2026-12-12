<script setup>
function playAudio () {
  document.querySelector('#histoire-audio').play()
}
</script>

<audio id="histoire-audio">
  <source src="/histoire.mp3" type="audio/mpeg">
</audio>

# Getting started with Histoire

## Overview

> Histoire is the French word for "Story" and is pronounced `/is.twaʁ/`, like "is·twar" <button class="btn p-1 leading-none" v-on:click="playAudio"><Icon icon="carbon:volume-up-filled" class="w-4 h-4 align-middle"/></button>

Use Histoire to develop and document Vue components in a component book. Check the [Node.js and Vite requirements](../getting-started.md), then set up the Vue plugin in your project.

[Learn what you can build with Histoire](../index.md).

<DemoLinks framework="vue3" />

## Installation

Install the `histoire` and `@histoire/plugin-vue` packages into your project:

```shell
pnpm i -D histoire @histoire/plugin-vue
# OR
npm i -D histoire @histoire/plugin-vue
# OR
yarn add -D histoire @histoire/plugin-vue
```

Histoire uses your Vite configuration to compile `.vue` files. If your project or framework already configures Vue for Vite, skip this step. Otherwise, install `vite` and `@vitejs/plugin-vue` as dev dependencies and add `vue()` to your Vite plugins.

```ts [vite.config.ts]
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
})
```

Create an `histoire.config.js` or `histoire.config.ts` file in your project root to enable the Vue plugin:

```ts [histoire.config.ts]
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  plugins: [
    HstVue(),
  ],
})
```

## Write your first story

Create `Button.story.vue` in your project.

```vue [Button.story.vue]
<template>
  <Story title="Button">
    <button>Continue</button>
  </Story>
</template>
```

## Command Line Interface

Add these scripts to `package.json`.

```json [package.json]
{
  "scripts": {
    "story:dev": "histoire dev",
    "story:build": "histoire build",
    "story:preview": "histoire preview"
  }
}
```

Run `pnpm story:dev` (or `npm run story:dev`) and open the printed address. Select **Button** in Stories. Changes to the story appear as you edit.

Use `story:build` to build a static book and `story:preview` to serve it locally. Run `npx histoire --help` for CLI options such as `--port`.

## TypeScript

To enable the global components types in your project, create an `env.d.ts` file at the root of your project if it doesn't already exist.

```ts [env.d.ts]
/// <reference types="@histoire/plugin-vue/components" />
```

If your TypeScript project has an explicit `include` list that excludes `env.d.ts`, add the file to that list.

Nuxt already includes root declaration files. Keep Nuxt’s generated TypeScript configuration intact. Overriding `include` in a project that extends it can remove auto-import types.

## Nuxt, Quasar and other libraries

See [Ecosystem](./ecosystem.md) for [Nuxt](./ecosystem.md#nuxt), [Quasar CLI](./ecosystem.md#quasar-cli) and UI library setup.

## Configuration

See [configuring Histoire](../config.md) for shared setup, Vite overrides, and theming.

## Community

If you have questions or need help, reach out to the community at [Discord](https://discord.gg/KpCnT72rJk) and [GitHub Discussions](https://github.com/histoire-dev/histoire/discussions).
