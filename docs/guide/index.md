---
sidebarDepth: 2
---

<script setup>
function playAudio () {
  document.querySelector('#histoire-audio').play()
}
</script>

<audio id="histoire-audio">
  <source src="/histoire.mp3" type="audio/mpeg">
</audio>

<div class="flex justify-center mt-12">
  <img src="/logo.svg" alt="Histoire logo" class="max-h-[256px]">
</div>

# Why Histoire

## Overview

> Histoire is the French word for "Story" and is pronounced `/is.twaʁ/`, like "is·twar" <button class="btn p-1 leading-none" v-on:click="playAudio"><Icon icon="carbon:volume-up-filled" class="w-4 h-4 align-middle"/></button>

Histoire builds a component book from the stories in your Vite project. A story renders one or more components in isolation, and each variant shows a specific state, such as default, disabled, or loading. Add controls to change props, and Markdown to explain when to use each variant.

Histoire reuses your Vite configuration, including the plugins that handle TypeScript, JSX, and styles. You write stories in the same Vue, Svelte, or React syntax as your project and see edits through Vite's hot updates. Build a code-split book to share with your team.

<div class="demo-links-box border-green-200 dark:border-green-900">
  <img src="/vue.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="vue3" />
</div>

<div class="demo-links-box border-orange-200 dark:border-orange-900">
  <img src="/svelte.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="svelte3" />
</div>

Follow the [getting started guide](./getting-started.md) to create your first story.

## Features

### Vue, React and Svelte

Write stories in the syntax of your framework. Nuxt, Quasar and SvelteKit projects work through their Vite configuration. See [supported frameworks](./getting-started.md#supported-frameworks).

### A canvas built for components

![A single variant at 244% zoom with auto fit sizing](/blog/since-beta-1/canvas.png)

Zoom, resize, pick viewport presets, switch backgrounds, and measure spacing with the [measure tool](./ui-shell.md). Arrange variants in a grid, a list, or a [props matrix](./ui-matrix.md).

### Controls and inspector

Edit a variant's state with the [built-in controls](https://controls.histoire.dev) or your own, then read events, docs, and source in the [inspector](./ui-inspector.md).

### Story tests

![A story with a mocked module: passing, failing, skipped and todo tests](/blog/since-beta-1/tests.png)

Register [tests](./testing.md) next to a story, [mock](./mocking.md) modules with `vi.mock` and the network with `histoire/network`, and run them in the workbench, the terminal, or CI with `histoire test`.

### Visual regression testing

![Reviewing a visual change in the workbench diff view, with Approve baseline ready](/blog/since-beta-1/visual-review.png)

Compare variants with approved baselines in the workbench or in CI. See [visual testing](./visual-testing.md), or use [Percy or Lost Pixel](./visual-testing-services.md).

### AI agents and comments

![Pinning a comment on the canvas and sending it to an agent](/blog/since-beta-1/ai-comment.png)

Connect local coding agents, pin [comments](./ui-comments.md) to the canvas, and review [plans and permissions](./ui-agents.md). The [MCP server](./mcp.md) lets other agents read stories and capture screenshots.

### Plugins

![The plugin marketplace](/blog/since-beta-1/marketplace.png)

Install official and community [plugins](./plugins/marketplace.md) for accessibility audits, design comparison, and more, or [write your own](./plugins/development.md).

### Embeds, SDK and design tokens

Embed a variant or a whole book elsewhere, or build on the [browser and Node SDK](./embedding.md). Histoire also generates stories for your [Tailwind design tokens](./tailwind.md).

### Dev console

![The startup banner and the dev console panel](/blog/since-beta-1/cli-banner.png)

`histoire dev` shows logs, requests, stories and test results in an interactive [terminal panel](./dev-console.md).

## Meet the team

<MeetTeam class="mb-24" />

## Sponsors

<p align="center">
  <a href="https://guillaume-chau.info/sponsors/" target="_blank">
    <img src='https://akryum.netlify.app/sponsors.svg'/>
  </a>
</p>

<div class="flex justify-center mb-12">
  <SponsorButton/>
</div>

<div class="text-center my-4">
  <a href="https://www.netlify.com">
    <img src="https://www.netlify.com/img/global/badges/netlify-color-accent.svg" alt="Deploys by Netlify" />
  </a>
</div>
