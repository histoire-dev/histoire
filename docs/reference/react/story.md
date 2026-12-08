# Story

Create a story. Render it once at the top of the default-exported story component. Import from `@histoire/plugin-react`.

```tsx
import { Story, Variant } from '@histoire/plugin-react'

export default function ButtonStory() {
  return (
    <Story title="Button">
      <Variant title="Default">Hello world</Variant>
    </Story>
  )
}
```

## `title`

Title of the story.

```tsx
<Story title="My story">Hello world</Story>
```

## `id`

Id of the story used in the URL. By default, the id is automatically generated from the file path.

```tsx
<Story id="my-story">Hello world</Story>
```

## `layout`

Layout of the story. Object with the following properties:
  - `type` (optional): `'single'` or `'grid'`; omitted, the story follows the default arrangement
  - `width` (optional): variant width in pixels in Grid, List and Matrix, instead of the canvas viewport width
  - `height` (optional): variant height in pixels in Grid, List and Matrix, instead of the canvas viewport height
  - `padding` (optional): space in pixels around each variant in every arrangement; defaults to [`ui.framePadding`](../config.md#ui-framepadding)

```tsx
<Story layout={{ type: 'grid', width: 300 }}>
  {/* ... */}
</Story>
```

## `matrix`

Explicit finite values for [props matrix](../../guide/ui-matrix.md) axes. Each axis is either an array of strings, numbers, booleans or `null`, or a numeric range `{ min, max, step }`.

```tsx
<Story matrix={{ axes: { variant: ['primary', 'secondary'], size: ['sm', 'md', 'lg'] } }}>
  {/* ... */}
</Story>
```

## `group`

The id of a group to include the story in.

```tsx
<Story group="my-group">Hello world</Story>
```

[Learn more](../../guide/react/hierarchy.md)

## `icon`

An [Iconify id](https://icones.js.org/) to customize the story icon in the tree.

```tsx
<Story icon="lucide:cpu">Hello world</Story>
```

## `iconColor`

The icon color.

```tsx
<Story iconColor="#8B5CF6">Hello world</Story>
```

## `docsOnly`

This story will only render a documentation page.

```tsx
<Story group="top" docsOnly icon="carbon:bookmark" />
```

## `source`

The copyable source code of the story. React source is not generated automatically.

```tsx
<Story source="<Button>Hi</Button>">
  {/* ... */}
</Story>
```

## `responsiveDisabled`

Disables the responsive menu, resize handles and makes the canvas always fit the available space. On `Story`, this only applies to stories without explicit `Variant` children; otherwise set it on each [`Variant`](./variant.md#responsivedisabled).

```tsx
<Story responsiveDisabled>
  {/* ... */}
</Story>
```

## `autoPropsDisabled`

Disables the automatic detection of props of the components in the story. On `Story`, this only applies to stories without explicit `Variant` children; otherwise set it on each [`Variant`](./variant.md#autopropsdisabled).

```tsx
<Story autoPropsDisabled>
  {/* ... */}
</Story>
```

## `meta`

JSON metadata published in the story catalog for plugins, for example `design` for [@histoire/plugin-designs](../../guide/plugins/designs.md). Functions and components are left out. Large or deeply nested metadata is left out of the catalog with a warning; keep each story or variant `meta` under 64 KiB.

```tsx
<Story meta={{ design: { type: 'figma', url: 'https://www.figma.com/design/KEY/Button' } }}>
  {/* ... */}
</Story>
```

## `initState`

Function returning the default initial state, optionally a promise. Each variant receives its own copy, exposed as `state` to the render callback and `controls`. A variant [`initState`](./variant.md#initstate) overrides it.

```tsx
<Story initState={() => ({ label: 'Hi', disabled: false })}>
  {({ state }) => <Button disabled={state.disabled}>{state.label}</Button>}
</Story>
```

[Learn more](../../guide/react/controls.md)

## `setupApp`

A function to configure the mounted story. It runs after the global `setupFile`, before the variant [`setupApp`](./variant.md#setupapp). Use `defineSetupReact` for typing.

It receives a payload object as parameter with the following properties:

- `app`: The React `Root` owned by this mount.
- `story`: The story object, `null` during collection.
- `variant`: The selected variant, `null` during collection and hidden configuration.
- `globals`: The current host-owned globals of the story document.
- `addWrapper(component)`: Registers a provider component. The first registered wrapper is outermost.
- `isActive()`: Whether the captured root is still mounted. Check it after awaited work.

Return a wrapper component or register wrappers with `addWrapper`.

```tsx
import { defineSetupReact, Story } from '@histoire/plugin-react'
import { ThemeProvider } from './theme'

const setupApp = defineSetupReact(({ addWrapper }) => {
  addWrapper(({ children }) => <ThemeProvider>{children}</ThemeProvider>)
})

export default function MyStory() {
  return <Story setupApp={setupApp}>{/* ... */}</Story>
}
```

[Learn more](../../guide/react/stories.md#setup-providers)

## `controls`

Function rendering the content of the 'Controls' pane, receiving `{ state }`. This is the default for variants of the story; a variant `controls` replaces it.

```tsx
<Story
  initState={() => ({ label: 'Hi' })}
  controls={({ state }) => (
    <HstText title="Label" value={state.label} onChange={value => state.label = value} />
  )}
>
  {/* ... */}
</Story>
```

[Learn more](../../guide/react/controls.md)

## `children`

`Variant` elements, optionally inside fragments or elements. Without `Variant` children, the content becomes an implicit `_default` variant; it may be a render callback receiving `{ state }`.

```tsx
<Story>
  <Variant title="Default">Hello world</Variant>
</Story>
```
