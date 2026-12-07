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

Histoire builds a component book from stories in your Vite project. Browse the book to see how components look and behave in different states.

<div class="demo-links-box border-green-200 dark:border-green-900">
  <img src="/vue.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="vue3" />
</div>

<div class="demo-links-box border-orange-200 dark:border-orange-900">
  <img src="/svelte.svg" class="w-10 h-10 mt-3" />
  <DemoLinks framework="svelte3" />
</div>

A story renders one or more components in isolation. Each variant shows a specific use case or state. A button story might have default, disabled, and loading variants.

Write a story in your framework, import the components, and render them in each variant. Add controls to change props or state and Markdown to explain when to use each variant. The book gives your team one place to develop, document, and test components.

Follow the [getting started guide](./getting-started.md) to create your first story.

## Why should I use Histoire?

Histoire reuses your Vite configuration, including the plugins that handle TypeScript, JSX, and styles. Write stories in the same Vue, Svelte, or React syntax you use in your project, and see edits through Vite's hot updates.

Build a code-split book to share with your team. Configure its theme to match your project, or install plugins to add workbench features.

## Features

### :package: Vue, React and Svelte

Write stories in the syntax of your framework. Nuxt, Quasar and SvelteKit projects are supported through their Vite configuration. See [Getting started](./getting-started.md#supported-frameworks).

### :microscope: A canvas built for components

![A single variant at 244% zoom with auto fit sizing](/blog/since-beta-1/canvas.png)

Zoom and fit variants, resize them or pick viewport presets, switch the background or use a checkerboard to check transparency, and measure spacing with the [measure tool](./ui-shell.md). Arrange variants in a grid, a list or a [props matrix](./ui-matrix.md) that renders every combination of your props.

### :musical_keyboard: Controls and a story inspector

Edit a variant's state with the [built-in controls](https://controls.histoire.dev) or your own, save presets, and read events, documentation and generated source in the [inspector](./ui-inspector.md). In Vue stories, copy source that reflects the variant's current state.

### :book: Markdown docs

Add Markdown documentation with syntax-highlighted code examples, next to the variants it describes.

### :robot: AI agents and comments

![Pinning a comment on the canvas and sending it to an agent](/blog/since-beta-1/ai-comment.png)

Connect local coding agents through the Agent Client Protocol, start [threads](./ui-comments.md), and pin comments to an exact spot on the canvas. [Plan approvals and permissions](./ui-agents.md) keep you in control. The [MCP server](./mcp.md) also lets other agents read your stories and capture screenshots.

### :test_tube: Story tests with real mocks

![A story with a mocked module: passing, failing, skipped and todo tests](/blog/since-beta-1/tests.png)

Stories run in an isolated iframe on your project's Vitest. Register [tests](./testing.md) next to a story, mock modules with `vi.mock`, and run them in the workbench, in the terminal or in CI with `histoire test`.

### :camera: Visual regression testing

![Reviewing a visual change in the workbench diff view, with Approve baseline ready](/blog/since-beta-1/visual-review.png)

Capture variants and matrix cases, compare them with approved baselines, review differences in the workbench and approve them in one click. Run the same comparison in CI with an offline HTML report. See [visual testing](./visual-testing.md). You can also use [Percy](/examples/visual-regression-testing/percy) or [Lost Pixel](/examples/visual-regression-testing/lost-pixel).

### :wheelchair: Accessibility and designs

Run axe-core audits on a variant with the [Accessibility plugin](./plugins/a11y.md), and compare it with the design it implements using the [Designs plugin](./plugins/designs.md).

### :jigsaw: Plugins and marketplace

![The plugin marketplace](/blog/since-beta-1/marketplace.png)

Install official and community [plugins](./plugins/marketplace.md) from the workbench, or [write your own](./plugins/development.md) to add panes, canvas tools and inspector tabs.

### :link: Embeds and SDK

Embed a variant or a whole book in another site, or build your own interface on top of the [browser and Node SDK](./embedding.md).

### :art: Automatic design tokens

Histoire discovers [Tailwind CSS v3 configurations and v4 theme stylesheets](/examples/tailwind) and generates stories for their design tokens.

### :mag: Fast search

Search story titles and documentation with `Ctrl`/`⌘`+`K`, or browse the home page, which lists your stories as cards.

### :computer: A dev console

![The startup banner and the dev console panel](/blog/since-beta-1/cli-banner.png)

`histoire dev` shows logs, requests, stories and test results in an interactive [terminal panel](./getting-started.md#dev-console).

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
