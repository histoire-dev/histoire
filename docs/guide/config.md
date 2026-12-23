# Configuring Histoire

Put Histoire options in a standalone config file or under `histoire` in your Vite config. When both are present, Histoire merges them, giving standalone values priority where they overlap. Some fields, such as plugins, combine entries.

[Configuration reference](../reference/config.md)

## Config file

### Standalone file

Create a config file in your project and export its settings as the default export. Use `defineConfig` for TypeScript checking and completion. Histoire checks the project root first, then parent directories. In each directory, it looks for these names in order:

- `histoire.config.ts`
- `histoire.config.js`
- `.histoire.ts`
- `.histoire.js`

Example:

```ts [histoire.config.js]
import { defineConfig } from 'histoire'

export default defineConfig({
  // your Histoire configuration
})
```

### Vite config file

Put Histoire settings under the `histoire` key. Add `/// <reference types="histoire" />` at the top to type-check that key.

```ts [vite.config.js]
/// <reference types="histoire" />

import { defineConfig } from 'vite'

export default defineConfig({
  histoire: {
    // your Histoire configuration
  },
})
```

## Overriding Vite configuration

Set the `vite` property in your Histoire config to override Vite options for the book.

```ts [histoire.config.js]
import { defineConfig } from 'histoire'

export default defineConfig({
  vite: {
    // Any Vite configuration
  },
})
```

```ts [vite.config.js]
/// <reference types="histoire" />

import { defineConfig } from 'vite'

export default defineConfig({
  // ...
  histoire: {
    vite: {
      // Any Vite configuration
    },
  },
})
```
::: warning

If a CommonJS dependency needs pre-bundling in development and Vite misses it, add the dependency to `vite.optimizeDeps.include`.

```ts [histoire.config.js]
import { defineConfig } from 'histoire'

export default defineConfig({
  vite: {
    optimizeDeps: {
      include: ['lodash'],
    },
  },
})
```
:::

### Conditions in Vite config

Use `process.env.HISTOIRE` to choose values conditionally in your Vite config.

```ts [vite.config.js]
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: process.env.HISTOIRE ? 6006 : 3000,
  },
})
```

### Ignoring plugins

To skip a Vite plugin when Histoire runs, add its name to `viteIgnorePlugins`.

```ts [histoire.config.js]
import { defineConfig } from 'histoire'

export default defineConfig({
  viteIgnorePlugins: [
    'vite:html',
    'vite-plugin-some-stuff',
  ],
})
```

You can get the name of the plugins with `console.log(somePlugin().name)` or by looking at its source code ([example](https://github.com/ElMassimo/vite-plugin-full-reload/blob/bfabc4720a04b8c75d4d17f6f4876fdf822cad22/src/index.ts#L43)).

Histoire excludes Vike's application plugins from its dev server, story collection and static build. Other Vite plugins in the same preset still run. Vike may still log warnings when Histoire reads your Vite config.

## Global JS and CSS

Set `setupFile` to load shared CSS or JavaScript in your stories.

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  setupFile: '/src/histoire.setup.ts'
})
```

Import shared styles or helpers in that file.

```ts [src/histoire.setup.ts]
import './histoire.css' // Import global CSS
```

Export the setup function for your framework to configure the story app.

| Framework | Setup function |
| --------- | -------------- |
| Vue 3 | `setupVue3` |
| React | `setupReact` |
| Svelte | `setupSvelte3`, `setupSvelte4`, or `setupSvelte5`, matching your Svelte version |

### Vue setup

Export `setupVue3` from your setup file to configure the Vue story app. Use `defineSetupVue3` to type the callback parameters.

```ts [src/histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { createPinia } from 'pinia'

export const setupVue3 = defineSetupVue3(({ app, story, variant }) => {
  const pinia = createPinia()
  app.use(pinia) // Add Pinia store
})
```

[Vue app setup](./vue3/app-setup.md) covers setup order, lifecycle hooks, and examples.

## Theming

Set the book's title, logo, logo link, and favicon under `theme`.

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  theme: {
    title: 'Acme Inc.',
    logo: {
      square: './img/square.png',
      light: './img/light.png',
      dark: './img/dark.png'
    },
    logoHref: 'https://acme.com',
    favicon: './favicon.ico',
  }
})
```

### Colors

Set `theme.colors.primary` and `theme.colors.gray` to brand and neutral palettes. Each palette uses numbered shades.

#### Built-in colors {#builtin-colors}

Import a palette from `defaultColors`.

```ts [histoire.config.ts]
import { defaultColors, defineConfig } from 'histoire'

export default defineConfig({
  theme: {
    colors: {
      gray: defaultColors.zinc,
      primary: defaultColors.cyan
    }
  }
})
```

`defaultColors` contains the Tailwind palettes, from `slate`, `gray`, `zinc` and `neutral` to `red`, `emerald`, `cyan`, `violet`, `rose` and the other color names.

#### Custom colors

To use a custom palette, map shade numbers to color values.

```ts [histoire.config.ts]
import { defineConfig } from 'histoire'

export default defineConfig({
  theme: {
    colors: {
      primary: {
        50: '#ecfeff',
        500: '#06b6d4',
        900: '#164e63',
        // ...every shade from 50 to 900 (gray also accepts 750, 850 and 950)
      },
    },
  },
})
```

## Development server {#development-server}

`histoire dev` starts a lightweight HTTP proxy before it loads the project configuration. It listens on `--port` and `--host` (default `localhost:6006`; `--port 0` picks a free port). Once the configuration is loaded, `server.port` and `server.host` from the `vite` option move the listener, unless the matching flag was given. `server.https` is not supported: the proxy serves plain HTTP. Vite runs privately on a loopback port, and HMR, story requests and configured Vite proxy routes travel through the proxy.

While the configuration, story collection or runtime setup runs, document requests receive a loading screen and other requests receive HTTP 503.

The proxy watches the Histoire and Vite configs, and the local modules they import. On a relevant edit it stops the old runtime, runs plugin cleanup (ten seconds at most, then the process tree is terminated) and starts a replacement. The public port stays bound unless the edit changes the configured address. Config errors stay visible until a later edit fixes them. Modules Node loads natively (`.mjs`, `.cjs`, `.js` in a `type: module` package) and installed packages are not tracked: restart by hand after editing them. SDK managed or middleware hosting and stdio MCP keep their own automatic config restarts and caller-owned listeners.
