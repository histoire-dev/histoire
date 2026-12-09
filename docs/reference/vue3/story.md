# Story

Declares a story. Place `<Story>` at the top level of the story file.

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the story. Defaults to the file name. |
| `id` | `string` | Id used in the URL. Defaults to an id generated from the file path. Set it so the URL does not change when the file moves. |
| `group` | `string` | Id of a [group](../../guide/vue3/hierarchy.md#groups) to include the story in. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the tree. |
| `iconColor` | `string` | Color of the icon. |
| `docsOnly` | `boolean` | Renders only a documentation page. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the story. |

```vue [Button.story.vue]
<template>
  <Story title="Button" id="button" group="top" icon="lucide:cpu" icon-color="#8B5CF6">
    Hello world
  </Story>
</template>
```

Documentation-only stories pair `docs-only` with a `<docs>` block:

```vue [Button.story.vue]
<template>
  <Story group="top" docs-only icon="carbon:bookmark" />
</template>

<docs lang="md">
# Welcome

Learn more about Histoire [here](https://histoire.dev/).
</docs>
```

## `layout` {#layout}

Object with the following properties:

- `type` (optional): `'single'` or `'grid'`. When omitted, the story follows the default arrangement.
- `width` (optional): variant width in pixels in Grid, List and Matrix, instead of the canvas viewport width <Badge type="tip" text="1.0-beta.3+" />
- `height` (optional): variant height in pixels in Grid, List and Matrix, instead of the canvas viewport height <Badge type="tip" text="1.0-beta.3+" />
- `padding` (optional): space in pixels around each variant in every arrangement, with aligners marking its corners. Defaults to [`ui.framePadding`](../config.md#ui-framepadding). <Badge type="tip" text="1.0-beta.3+" />

```vue [Button.story.vue]
<Story :layout="{ type: 'grid', width: 300 }">
  <!-- ... -->
</Story>
```

[Learn more](../../guide/vue3/stories.md#layout)

## `matrix` {#matrix}

Explicit finite values for [props matrix](../../guide/ui-matrix.md) axes. They override automatically detected values for the same prop name. Each axis is either an array of strings, numbers, booleans or `null`, or a numeric range `{ min, max, step }`.

```vue [Button.story.vue]
<template>
  <Story
    title="Button"
    :matrix="{ axes: { variant: ['primary', 'secondary'], size: ['sm', 'md', 'lg'] } }"
  >
    <!-- ... -->
  </Story>
</template>
```

## `source` {#source}

The copyable source code of the story.

```vue [Button.story.vue]
<script setup>
const source = `<input v-model.number="count" type="number">`
</script>

<template>
  <Story :source="source">
    <!-- ... -->
  </Story>
</template>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins, for example `design` for [@histoire/plugin-designs](../../guide/plugins/designs.md). Only JSON values (strings, numbers, booleans, `null`, arrays and plain objects) reach plugins; functions and components are left out. Large or deeply nested metadata is left out of the catalog with a warning; keep each story or variant `meta` under 64 KiB. A [variant `meta`](./variant.md#meta) takes precedence per key.

```vue [Button.story.vue]
<template>
  <Story :meta="{ design: { type: 'figma', url: 'https://www.figma.com/design/KEY/Button' } }">
    <!-- ... -->
  </Story>
</template>
```

Type your own keys by augmenting `@histoire/shared`:

```ts
declare module '@histoire/shared' {
  // Story and Variant
  interface CommonMeta {
    owner?: string
  }
}
```

## `initState` {#initstate}

Function that returns the initial state, used as the default for variants. A variant [`initState`](./variant.md#initstate) overrides it. See the [runtime migration guide](../../guide/testing.md#state-ownership) for non-serializable state and custom controls.

```vue [Button.story.vue]
<script setup>
function initState() {
  return { disabled: false, content: 'Hello world' }
}
</script>

<template>
  <Story title="My Button" :init-state="initState">
    <template #default="{ state }">
      <button :disabled="state.disabled">
        {{ state.content }}
      </button>
    </template>
  </Story>
</template>
```

[Learn more](../../guide/vue3/controls.md#init-state)

## `setupApp` {#setupapp}

Function that configures the Vue application. It is the default for the variants of the story and runs after the global setup; a variant [`setupApp`](./variant.md#setupapp) runs after it. It receives an object with:

- `app`: the Vue application instance.
- `story`: the story object.
- `variant`: the variant object.

```vue [Button.story.vue]
<script setup>
function mySetupApp({ app, story, variant }) {
  app.provide('demo', 'meow')
}
</script>

<template>
  <Story :setup-app="mySetupApp">
    <!-- ... -->
  </Story>
</template>
```

[Learn more](../../guide/vue3/app-setup.md#local-setup)

## Slot: `default` {#slot-default}

Content of the story. Without `<Variant>` children, it becomes an implicit variant and receives `{ state }`, the current state of the variant when you use `initState`.

## Slot: `controls` {#slot-controls}

Content of the Controls pane. It is the default for the variants of the story; a variant `controls` slot replaces it. Receives `{ state }`.

```vue [Button.story.vue]
<template>
  <Story>
    <template #controls="{ state }">
      <!-- Interact with state here -->
      {{ state }}
    </template>

    <Variant>
      <!-- Controls reused here -->
    </Variant>
  </Story>
</template>
```

[Learn more](../../guide/vue3/controls.md#controls-panel)
