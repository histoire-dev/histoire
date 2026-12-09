# Hst.Story

Declares a story. Place `<Hst.Story>` at the top level of the story file.

Unlike in Vue and React, `Hst.Story` has no `initState` or `setupApp`. Set [`setupApp`](./variant.md#setupapp) on each `Hst.Variant`.

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the story. Defaults to the file name. |
| `id` | `string` | Id used in the URL. Defaults to an id generated from the file path. Set it so the URL does not change when the file moves. |
| `group` | `string` | Id of a [group](../../guide/svelte3/hierarchy.md) to include the story in. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the tree. |
| `iconColor` | `string` | Color of the icon. |
| `docsOnly` | `boolean` | Renders only a documentation page. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. Applies only to stories without explicit `Hst.Variant` children; otherwise set it on each [`Hst.Variant`](./variant.md#props). |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the story. Same restriction as `responsiveDisabled`. |

```svelte [Button.story.svelte]
<Hst.Story title="Button" id="button" group="top" icon="lucide:cpu" iconColor="#8B5CF6">
  Hello world
</Hst.Story>
```

## `layout` {#layout}

Object with the following properties:

- `type` (optional): `'single'` or `'grid'`. When omitted, the story follows the default arrangement.
- `width` (optional): variant width in pixels in Grid, List and Matrix, instead of the canvas viewport width <Badge type="tip" text="1.0-beta.3+" />
- `height` (optional): variant height in pixels in Grid, List and Matrix, instead of the canvas viewport height <Badge type="tip" text="1.0-beta.3+" />
- `padding` (optional): space in pixels around each variant in every arrangement, with aligners marking its corners. Defaults to [`ui.framePadding`](../config.md#ui-framepadding). <Badge type="tip" text="1.0-beta.3+" />

```svelte [Button.story.svelte]
<Hst.Story layout={{ type: 'grid', width: 300 }}>
  <!-- ... -->
</Hst.Story>
```

[Learn more](../../guide/svelte3/stories.md#layout)

## `matrix` {#matrix}

Explicit finite values for [props matrix](../../guide/ui-matrix.md) axes. They override automatically detected values for the same prop name. Each axis is either an array of strings, numbers, booleans or `null`, or a numeric range `{ min, max, step }`.

```svelte [Button.story.svelte]
<Hst.Story matrix={{ axes: { variant: ['primary', 'secondary'], size: ['sm', 'md', 'lg'] } }}>
  <!-- ... -->
</Hst.Story>
```

## `source` {#source}

The copyable source code of the story.

```svelte [Button.story.svelte]
<script>
  const source = `<input bind:value={count} type="number">`
</script>

<Hst.Story {source}>
  <!-- ... -->
</Hst.Story>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins, for example `design` for [@histoire/plugin-designs](../../guide/plugins/designs.md). Functions and components are left out. Large or deeply nested metadata is left out of the catalog with a warning; keep each story or variant `meta` under 64 KiB. A [variant `meta`](./variant.md#meta) takes precedence per key.

```svelte [Button.story.svelte]
<Hst.Story meta={{ design: { type: 'figma', url: 'https://www.figma.com/design/KEY/Button' } }}>
  <!-- ... -->
</Hst.Story>
```

## Slot: `default` {#slot-default}

`Hst.Variant` elements, or the content of an implicit variant.

## Slot: `controls` {#slot-controls}

Content of the Controls pane. It is the default for the variants of the story; a variant `controls` slot replaces it.

```svelte [Button.story.svelte]
<Hst.Story>
  <svelte:fragment slot="controls">
    <!-- Interact with state here -->
  </svelte:fragment>

  <Hst.Variant>
    <!-- Controls reused here -->
  </Hst.Variant>
</Hst.Story>
```

[Learn more](../../guide/svelte3/controls.md#controls-panel)
