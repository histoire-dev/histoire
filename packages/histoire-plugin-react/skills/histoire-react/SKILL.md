---
name: histoire-react
description: Create or debug Histoire React stories (.story.tsx or .story.jsx), variant render callbacks, synchronized controls and React providers with @histoire/plugin-react.
---

# React stories

Register `HstReact()` from `@histoire/plugin-react` in Histoire config. Keep the project's JSX transform in Vite config. Export a default React component and declare variants directly inside its `Story`. Collection finds declarations without rendering variant contents, so keep them visible in the story component.

Adapt this `Button.story.tsx` example to the component's public API:

```tsx
import { HstCheckbox, Story, Variant } from '@histoire/plugin-react'

export default function ButtonStory() {
  return (
    <Story title="Button">
      <Variant
        id="interactive"
        initState={() => ({ disabled: false })}
        title="Interactive"
        controls={({ state }) => (
          <HstCheckbox
            title="Disabled"
            value={state.disabled}
            onChange={(value) => { state.disabled = value }}
          />
        )}
      >
        {({ state }) => <button type="button" disabled={state.disabled}>Save</button>}
      </Variant>
    </Story>
  )
}
```

- For a static example, render JSX directly inside `Story`. Explicit variant IDs preserve links across reordering.
- Each variant initializes independent state. Put `initState` on the variant for TypeScript inference in its callbacks or on the story for shared defaults. Keep shared values in callback `state` and use React hooks for component-local state. Set `controls` on `Story` for defaults. Variant controls replace them.
- Use `source` for explicit source text and sibling `Button.story.md` for documentation. Supply prop controls explicitly.
- For providers, set `setupFile` to a TSX module. Import `defineSetupReact` from the plugin and export `setupReact = defineSetupReact(({ addWrapper }) => { addWrapper(({ children }) => <ThemeProvider>{children}</ThemeProvider>) })` with the project's provider.
- Register `onTest` from `histoire/client` at module scope. Calls in a component body repeat on rerender.

Check that every variant is listed and toggling a control updates the canvas across rerenders.
