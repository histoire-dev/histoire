# Variant

Declares a variant of a story. Render `<Variant>` inside [`Story`](./story.md), optionally inside fragments or elements, and import it from `@histoire/plugin-react`.

## Props {#props}

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | Title of the variant. Defaults to `untitled`. |
| `id` | `string` | Id used in the URL. Defaults to `<storyId>-<index>`, so set it to keep links working when you reorder variants. |
| `icon` | `string` | [Iconify id](https://icones.js.org/) of the icon shown in the tree. |
| `iconColor` | `string` | Color of the icon. |
| `responsiveDisabled` | `boolean` | Disables the responsive menu and resize handles, and makes the canvas fit the available space. |
| `autoPropsDisabled` | `boolean` | Disables automatic detection of the props of the components in the variant. |

```tsx
<Story>
  <Variant id="primary" title="Primary" icon="lucide:cpu" iconColor="#8B5CF6">
    <Button>Hello world</Button>
  </Variant>
</Story>
```

## `source` {#source}

The copyable source code of the variant. React source is not generated automatically.

```tsx
<Variant source="<Button>Hi</Button>">
  {/* ... */}
</Variant>
```

## `meta` {#meta}

JSON metadata published in the story catalog for plugins. Plugins use the variant value of a key first, then the story value.

```tsx
<Variant meta={{ design: { type: 'image', url: '/designs/button-dark.png' } }}>
  {/* ... */}
</Variant>
```

## `initState` {#initstate}

Function returning the initial state of the variant, optionally a promise. It overrides the story [`initState`](./story.md#initstate). The state is exposed as `state` to the render callback and `controls`.

```tsx
<Variant initState={() => ({ count: 0 })}>
  {({ state }) => <Counter value={state.count} />}
</Variant>
```

[Learn more](../../guide/react/controls.md)

## `setupApp` {#setupapp}

Function that configures the mounted story. It runs after the global `setupFile` and the story [`setupApp`](./story.md#setupapp), which documents the payload. Use `defineSetupReact` for typing.

```tsx
import { defineSetupReact } from '@histoire/plugin-react'

const setupApp = defineSetupReact(({ addWrapper }) => {
  // Register providers or configure the mounted root here
})
```

```tsx
<Variant setupApp={setupApp}>
  {/* ... */}
</Variant>
```

[Learn more](../../guide/react/stories.md#setup-providers)

## `controls` {#controls}

Function rendering the content of the Controls pane, receiving `{ state }`. It replaces the story [`controls`](./story.md#controls).

```tsx
<Story initState={() => ({ label: 'Hi' })}>
  <Variant
    controls={({ state }) => (
      <HstText title="Label" value={state.label} onChange={value => state.label = value} />
    )}
  >
    {({ state }) => <Button>{state.label}</Button>}
  </Variant>
</Story>
```

[Learn more](../../guide/react/controls.md)

## `children` {#children}

Content of the variant: a React node, or a render callback receiving `{ state }`.

```tsx
<Variant>
  <button>Hello world</button>
</Variant>
```
