# Variant

Declares a sub-story of the same component. Use `<Variant>` several times inside one [`<Story>`](./story.md).

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the variant. Defaults to `untitled`. |
| `id` | `string` | Id used in the URL. Defaults to `<storyId>-<index>`, so set it to keep links working when you reorder variants. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the UI. |
| `iconColor` | `string` | Color of the icon. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the variant. |

```vue [Button.story.vue]
<template>
  <Story title="Cars">
    <Variant id="fast" title="Fast" icon="lucide:car" icon-color="#8B5CF6">
      🏎️
    </Variant>
    <Variant id="slow" title="Slow">
      🚜
    </Variant>
  </Story>
</template>
```

## `source` {#source}

The copyable source code of the variant. You can also use the [`source` slot](#slot-source).

```vue [Button.story.vue]
<script setup>
const source = `<input v-model.number="count" type="number">`
</script>

<template>
  <Story>
    <Variant :source="source">
      <!-- ... -->
    </Variant>
  </Story>
</template>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins. A variant `meta` key does not merge with the story's: plugins such as [@histoire/plugin-designs](../../guide/plugins/designs.md) use the variant value first, then the story value.

```vue [Button.story.vue]
<template>
  <Story>
    <Variant :meta="{ design: { type: 'image', url: '/designs/button-dark.png' } }">
      <!-- ... -->
    </Variant>
  </Story>
</template>
```

## `initState` {#initstate}

Function that returns the initial state of the variant. It overrides the story [`initState`](./story.md#initstate).

```vue [Button.story.vue]
<script setup>
function initState() {
  return { disabled: false, content: 'Hello world' }
}
</script>

<template>
  <Story title="My Button">
    <Variant title="Default" :init-state="initState">
      <template #default="{ state }">
        <button :disabled="state.disabled">
          {{ state.content }}
        </button>
      </template>
    </Variant>
  </Story>
</template>
```

[Learn more](../../guide/vue3/controls.md#init-state)

## `setupApp` {#setupapp}

Function that configures the Vue application. It runs after the global setup and the story [`setupApp`](./story.md#setupapp), which documents the payload (`app`, `story`, `variant`).

```vue [Button.story.vue]
<script setup>
function mySetupApp({ app }) {
  app.provide('demo', 'meow')
}
</script>

<template>
  <Story>
    <Variant :setup-app="mySetupApp">
      <!-- ... -->
    </Variant>
  </Story>
</template>
```

[Learn more](../../guide/vue3/app-setup.md#local-setup)

## Slot: `default` {#slot-default}

Content of the variant. Receives `{ state }`, the current state of the variant when you use `initState`.

```vue [Button.story.vue]
<template>
  <Story>
    <Variant>
      <template #default="{ state }">
        <pre>{{ state }}</pre>
      </template>
    </Variant>
  </Story>
</template>
```

## Slot: `controls` {#slot-controls}

Content of the Controls pane. Replaces the story [`controls` slot](./story.md#slot-controls). Receives `{ state }`.

```vue [Button.story.vue]
<template>
  <Story>
    <Variant>
      <template #controls="{ state }">
        <!-- Interact with state here -->
        {{ state }}
      </template>
    </Variant>
  </Story>
</template>
```

[Learn more](../../guide/vue3/controls.md#controls-panel)

## Slot: `source` {#slot-source}

Manual copyable source code.

```vue [Button.story.vue]
<template>
  <Story>
    <Variant>
      <template #source>
        <textarea v-pre>
          <input v-model.number="count" type="number">
        </textarea>
      </template>
    </Variant>
  </Story>
</template>
```

[Learn more](../../guide/vue3/docs.md#source-code)
