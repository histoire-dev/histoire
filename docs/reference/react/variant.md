# Variant

Create a variant of a story. Must be declared inside [`Story`](./story.md), optionally inside fragments or elements. Import from `@histoire/plugin-react`.

```tsx
<Story>
  <Variant title="Default">
    <Button>Hello world</Button>
  </Variant>
</Story>
```

## `title`

Title of the variant.

```tsx
<Story>
  <Variant title="My variant">Hello world</Variant>
</Story>
```

## `id`

Id of the variant used in the URL. Defaults to `${storyId}-${index}`. Set it to keep links working when you reorder variants.

```tsx
<Story>
  <Variant id="my-variant">Hello world</Variant>
</Story>
```

## `icon`

An [Iconify id](https://icones.js.org/) to customize the variant icon in the tree.

```tsx
<Story>
  <Variant icon="lucide:cpu">Hello world</Variant>
</Story>
```

## `iconColor`

The icon color.

```tsx
<Story>
  <Variant iconColor="#8B5CF6">Hello world</Variant>
</Story>
```

## `source`

The copyable source code of the variant. React source is not generated automatically.

```tsx
<Story>
  <Variant source="<Button>Hi</Button>">
    {/* ... */}
  </Variant>
</Story>
```

## `responsiveDisabled`

Disables the responsive menu, resize handles and makes the canvas always fit the available space.

```tsx
<Story>
  <Variant responsiveDisabled>
    {/* ... */}
  </Variant>
</Story>
```

## `autoPropsDisabled`

Disables the automatic detection of props of the components in the story.

```tsx
<Story>
  <Variant autoPropsDisabled>
    {/* ... */}
  </Variant>
</Story>
```

## `meta`

JSON metadata published in the story catalog for plugins. Plugins use the variant value of a key first, then the story value.

```tsx
<Story>
  <Variant meta={{ design: { type: 'image', url: '/designs/button-dark.png' } }}>
    {/* ... */}
  </Variant>
</Story>
```

## `initState`

Function returning the initial state of this variant, optionally a promise. Overrides the story [`initState`](./story.md#initstate). The state is exposed as `state` to the render callback and `controls`.

```tsx
<Story>
  <Variant initState={() => ({ count: 0 })}>
    {({ state }) => <Counter value={state.count} />}
  </Variant>
</Story>
```

[Learn more](../../guide/react/controls.md)

## `setupApp`

A function to configure the mounted story. It runs after the global `setupFile` and the story [`setupApp`](./story.md#setupapp), which documents the payload. Use `defineSetupReact` for typing.

```tsx
import { defineSetupReact } from '@histoire/plugin-react'

const setupApp = defineSetupReact(({ app, story, variant, globals, addWrapper }) => {
  // Configure the mounted root here
})
```

```tsx
<Story>
  <Variant setupApp={setupApp}>
    {/* ... */}
  </Variant>
</Story>
```

[Learn more](../../guide/react/stories.md#setup-providers)

## `controls`

Function rendering the content of the 'Controls' pane, receiving `{ state }`. Replaces the story [`controls`](./story.md#controls).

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

## `children`

Content of the variant: a React node, or a render callback receiving `{ state }`.

```tsx
<Story>
  <Variant>
    <button>Hello world</button>
  </Variant>
</Story>
```
