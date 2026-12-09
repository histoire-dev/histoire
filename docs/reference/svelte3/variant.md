# Hst.Variant

Declares a sub-story of the same component. Use `<Hst.Variant>` several times inside one [`<Hst.Story>`](./story.md).

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the variant. Defaults to `untitled`. |
| `id` | `string` | Id used in the URL. Defaults to `<storyId>-<index>`, so set it to keep links working when you reorder variants. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the UI. |
| `iconColor` | `string` | Color of the icon. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the variant. |

```svelte [Button.story.svelte]
<Hst.Story title="Cars">
  <Hst.Variant id="fast" title="Fast" icon="lucide:car" iconColor="#8B5CF6">
    🏎️
  </Hst.Variant>
  <Hst.Variant id="slow" title="Slow">
    🚜
  </Hst.Variant>
</Hst.Story>
```

## `source` {#source}

The copyable source code of the variant.

```svelte [Button.story.svelte]
<script>
  const source = `<input bind:value={count} type="number">`
</script>

<Hst.Story>
  <Hst.Variant {source}>
    <!-- ... -->
  </Hst.Variant>
</Hst.Story>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins. Plugins use the variant value of a key first, then the story value.

```svelte [Button.story.svelte]
<Hst.Variant meta={{ design: { type: 'image', url: '/designs/button-dark.png' } }}>
  <!-- ... -->
</Hst.Variant>
```

## `setupApp` {#setupapp}

Function that configures the mounted story. It runs after the global `setupFile`. It receives an object with:

- `app`: the mounted Svelte component or app instance.
- `story`: the story object.
- `variant`: the variant object.
- `globals`: the current host-owned globals of the story document.

```svelte [Button.story.svelte]
<script>
  function mySetupApp({ app, story, variant, globals }) {
    // Configure the mounted component here
  }
</script>

<Hst.Story>
  <Hst.Variant setupApp={mySetupApp}>
    <!-- ... -->
  </Hst.Variant>
</Hst.Story>
```

[Learn more](../../guide/svelte3/stories.md#setup-file)

## Slot: `default` {#slot-default}

Content of the variant.

```svelte [Button.story.svelte]
<Hst.Variant>
  <button>Hello world</button>
</Hst.Variant>
```

## Slot: `controls` {#slot-controls}

Content of the Controls pane. It replaces the story [`controls` slot](./story.md#slot-controls).

```svelte [Button.story.svelte]
<Hst.Variant>
  <svelte:fragment slot="controls">
    <!-- Interact with state here -->
  </svelte:fragment>
</Hst.Variant>
```

[Learn more](../../guide/svelte3/controls.md#controls-panel)
