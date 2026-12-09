# Story

Declares a story. Render `<Story>` once at the top of the default-exported story component, and import it from `@histoire/plugin-react`.

```tsx [Button.story.tsx]
import { Story, Variant } from '@histoire/plugin-react'

export default function ButtonStory() {
  return (
    <Story title="Button">
      <Variant title="Default">Hello world</Variant>
    </Story>
  )
}
```

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the story. Defaults to the file name. |
| `id` | `string` | Id used in the URL. Defaults to an id generated from the file path. Set it so the URL does not change when the file moves. |
| `group` | `string` | Id of a [group](../../guide/react/hierarchy.md) to include the story in. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the tree. |
| `iconColor` | `string` | Color of the icon. |
| `docsOnly` | `boolean` | Renders only a documentation page. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. Applies only to stories without explicit `Variant` children; otherwise set it on each [`Variant`](./variant.md#props). |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the story. Same restriction as `responsiveDisabled`. |

```tsx
<Story title="Button" id="button" group="top" icon="lucide:cpu" iconColor="#8B5CF6">
  Hello world
</Story>
```

## `layout` {#layout}

Object with the following properties:

- `type` (optional): `'single'` or `'grid'`. When omitted, the story follows the default arrangement.
- `width` (optional): variant width in pixels in Grid, List and Matrix, instead of the canvas viewport width <Badge type="tip" text="1.0-beta.3+" />
- `height` (optional): variant height in pixels in Grid, List and Matrix, instead of the canvas viewport height <Badge type="tip" text="1.0-beta.3+" />
- `padding` (optional): space in pixels around each variant in every arrangement, with aligners marking its corners. Defaults to [`ui.framePadding`](../config.md#ui-framepadding). <Badge type="tip" text="1.0-beta.3+" />

```tsx
<Story layout={{ type: 'grid', width: 300 }}>
  {/* ... */}
</Story>
```

## `matrix` {#matrix}

Explicit finite values for [props matrix](../../guide/ui-matrix.md) axes. They override automatically detected values for the same prop name. Each axis is either an array of strings, numbers, booleans or `null`, or a numeric range `{ min, max, step }`.

```tsx
<Story matrix={{ axes: { variant: ['primary', 'secondary'], size: ['sm', 'md', 'lg'] } }}>
  {/* ... */}
</Story>
```

## `source` {#source}

The copyable source code of the story. React source is not generated automatically.

```tsx
<Story source="<Button>Hi</Button>">
  {/* ... */}
</Story>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins, for example `design` for [@histoire/plugin-designs](../../guide/plugins/designs.md). Functions and components are left out. Large or deeply nested metadata is left out of the catalog with a warning; keep each story or variant `meta` under 64 KiB. A [variant `meta`](./variant.md#meta) takes precedence per key.

```tsx
<Story meta={{ design: { type: 'figma', url: 'https://www.figma.com/design/KEY/Button' } }}>
  {/* ... */}
</Story>
```

## `initState` {#initstate}

Function returning the default initial state, optionally a promise. Each variant receives its own copy, exposed as `state` to the render callback and `controls`. A variant [`initState`](./variant.md#initstate) overrides it.

```tsx
<Story initState={() => ({ label: 'Hi', disabled: false })}>
  {({ state }) => <Button disabled={state.disabled}>{state.label}</Button>}
</Story>
```

[Learn more](../../guide/react/controls.md)

## `setupApp` {#setupapp}

Function that configures the mounted story. It is the default for the variants of the story and runs after the global `setupFile`; a variant [`setupApp`](./variant.md#setupapp) runs after it. Use `defineSetupReact` for typing. It receives an object with:

- `app`: the React `Root` owned by this mount.
- `story`: the story object, `null` during collection.
- `variant`: the selected variant, `null` during collection and hidden configuration.
- `globals`: the current host-owned globals of the story document.
- `addWrapper(component)`: registers a provider component. The first registered wrapper is outermost.
- `isActive()`: whether the captured root is still mounted. Check it after awaited work.

Return a wrapper component or register wrappers with `addWrapper`.

::: code-group

```tsx [MyStory.story.tsx]
import { defineSetupReact, Story } from '@histoire/plugin-react'
import { ThemeProvider } from './theme'

const setupApp = defineSetupReact(({ addWrapper }) => {
  addWrapper(({ children }) => <ThemeProvider>{children}</ThemeProvider>)
})

export default function MyStory() {
  return <Story setupApp={setupApp}>{/* ... */}</Story>
}
```

```tsx [theme.tsx]
import type { ReactNode } from 'react'

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <div data-theme="brand">{children}</div>
}
```

:::

[Learn more](../../guide/react/stories.md#setup-providers)

## `controls` {#controls}

Function rendering the content of the Controls pane, receiving `{ state }`. It is the default for the variants of the story; a variant `controls` replaces it.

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

## `children` {#children}

`Variant` elements, optionally inside fragments or elements. Without `Variant` children, the content becomes an implicit `_default` variant, and may be a render callback receiving `{ state }`.

```tsx
<Story>
  <Variant title="Default">Hello world</Variant>
</Story>
```
