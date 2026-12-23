# Ecosystem

Configure shared Vue libraries in your [setup file](./app-setup.md#global-setup), or use the dedicated plugin for Nuxt and Quasar CLI.

In dark mode, Histoire adds the class from `theme.darkClass` (default `dark`) to each story's `<html>` element. Libraries with a matching CSS selector follow the change automatically. Use [`onDarkChange`](./app-setup.md#dark-mode) for libraries with a programmatic theme setting.

## Nuxt

<DemoLinks framework="nuxt3" />

Histoire supports Nuxt 3 and 4 with the `@histoire/plugin-nuxt` package.

```bash
pnpm add -D @histoire/plugin-nuxt
```

Add the plugin in histoire config:

```js [histoire.config.js]
import { HstNuxt } from '@histoire/plugin-nuxt'
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  plugins: [
    HstVue(),
    HstNuxt(),
  ],
})
```

Ignore `.histoire` in git. Histoire generates its Nuxt build files in `.histoire/nuxt`, so it can run next to `nuxt dev` without sharing `.nuxt`. Change it with `HstNuxt({ buildDir: '.my-dir' })` (relative to the Nuxt root).

Each story app boots your Nuxt app: plugins, modules, `css`, runtime config and auto-imports. There is no Nitro server, so server routes don't answer. The plugin also:

- wraps stories in Nuxt UI's `UApp` when `@nuxt/ui` is installed, so tooltips, toasts and overlays work. Turn it off with `HstNuxt({ uiApp: false })` to add your own [wrapper](./wrapper.md),
- makes `@nuxtjs/color-mode` follow Histoire's dark mode: `useColorMode()` and the `<html>` classes use your color-mode options (`classSuffix`, `dataValue`...),
- serves the dev server handlers of Nuxt modules, such as `@nuxt/fonts`,
- bundles Nuxt Icon custom collections for apps using the `server` provider because Histoire runs without Nitro. Set `icon.clientBundle.includeCustomCollections: false` to opt out. List other icons in `icon.clientBundle.icons` to use them offline,
- gives story collection (Node) an in-memory IndexedDB and a `WebSocket` that never connects, so plugins that open them at startup don't fail.

### Skip app plugins

App plugins that only do app-wide background work (sync, analytics, PWA...) slow every story down. Skip them with `excludePlugins`. A string matches a part of the plugin file path, a `RegExp` is tested against it:

```js [histoire.config.js]
HstNuxt({
  excludePlugins: [
    '/app/plugins/analytics.client.ts',
    /@nuxt\/content\/.*websocket/,
  ],
})
```

For module options, `process.env.HISTOIRE` is set while Histoire runs, e.g. to turn off a realtime connection in `nuxt.config`:

```js [nuxt.config.js]
export default defineNuxtConfig({
  myRealtimeModule: {
    enabled: !process.env.HISTOIRE,
  },
})
```

### Mock the network

Nuxt's `$fetch` and `useFetch` go through the story document's `window.fetch`, so [network mocking](../mocking.md#network) answers them too. Set the defaults at the top level of your setup file: they then also answer requests made by Nuxt plugins while the app boots.

### Types and lint

`Story`, `Variant` and the `Hst*` controls are global components. Add their types as described in [TypeScript](./getting-started.md#typescript).

With `vue/no-undef-components` (projects that turn off component auto-imports), allow them in story files. This block replaces the rule options, so repeat your own `ignorePatterns`:

```js [eslint.config.js]
export default [
  {
    files: ['**/*.story.vue'],
    rules: {
      'vue/no-undef-components': ['error', {
        ignorePatterns: ['^Story$', '^Variant$', '^Hst'],
      }],
    },
  },
]
```

## Quasar

### Quasar CLI {#quasar-cli}

Quasar CLI projects (`@quasar/app-vite`) don't have a `vite.config` file. The `@histoire/plugin-quasar` package reads your `quasar.config` file instead.

```bash
pnpm add -D @histoire/plugin-quasar
```

```js [histoire.config.js]
import { HstQuasar } from '@histoire/plugin-quasar'
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  storyMatch: ['src/**/*.story.vue'],
  plugins: [
    HstVue(),
    HstQuasar(),
  ],
})
```

The plugin:

- reuses the Vite config Quasar CLI generates (aliases, `build.env`, `build.vitePlugins`, Sass variables, `extendViteConf`...),
- loads Quasar CSS, `extras`, `animations` and `css` entries,
- installs Quasar with your `framework` options (config, plugins, lang, icon set),
- installs your store from `src/stores/index`,
- runs client boot files in order. They receive a router using memory history, so they never change the URL of the story,
- syncs Quasar's `Dark` plugin with Histoire's dark mode.

App Extensions apply too: their boot files, CSS and `framework` options are loaded like the project's own.

While Histoire loads it, `quasar.config` sees your project folder as the working directory (`process.cwd()`, `path.resolve`), even if Histoire was started from another folder. Relative `fs` paths aren't covered: build them from `__dirname` or `ctx.appPaths`.

::: tip
The plugin reads the config through Quasar CLI's own loader. If your `@quasar/app-vite` version doesn't expose it, Histoire warns and evaluates `quasar.config` directly, without App Extension additions. Add those in your [setup file](./app-setup.md#global-setup) if your stories need them.
:::

### Vite plugin

In projects using `@quasar/vite-plugin` with a regular `vite.config` file, install Quasar in your setup file:

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { Dark, Notify, Quasar } from 'quasar'
import '@quasar/extras/material-icons/material-icons.css'
import 'quasar/src/css/index.sass'

export const setupVue3 = defineSetupVue3(({ app, onDarkChange }) => {
  app.use(Quasar, {
    plugins: { Notify },
  })

  onDarkChange(dark => Dark.set(dark))
})
```

## Vuetify

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'

export const setupVue3 = defineSetupVue3(({ app, onDarkChange }) => {
  const vuetify = createVuetify()
  app.use(vuetify)

  onDarkChange((dark) => {
    vuetify.theme.change(dark ? 'dark' : 'light')
  })
})
```

`theme.change()` requires Vuetify 3.9+. With older versions, set `vuetify.theme.global.name.value` instead.

`vite-plugin-vuetify` with `autoImport: true` works as is.

## PrimeVue

Point the dark mode selector to Histoire's dark class:

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import Aura from '@primeuix/themes/aura'
import PrimeVue from 'primevue/config'

export const setupVue3 = defineSetupVue3(({ app }) => {
  app.use(PrimeVue, {
    theme: {
      preset: Aura,
      options: {
        darkModeSelector: '.dark',
      },
    },
  })
})
```

## Element Plus

Element Plus styles its dark mode with the `dark` class on `<html>`, so it follows Histoire automatically once you import its dark CSS variables:

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

export const setupVue3 = defineSetupVue3(({ app }) => {
  app.use(ElementPlus)
})
```

## Naive UI

Naive UI themes through a provider component. Add it as a [wrapper](./wrapper.md) and follow dark mode with `onDarkChange`:

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { darkTheme, NConfigProvider } from 'naive-ui'
import { defineComponent, h, ref } from 'vue'

export const setupVue3 = defineSetupVue3(({ addWrapper, onDarkChange }) => {
  const dark = ref(false)
  onDarkChange((value) => {
    dark.value = value
  })

  addWrapper(defineComponent({
    // Histoire passes these to every wrapper.
    props: ['story', 'variant'],
    setup: (_, { slots }) => () => h(NConfigProvider, { theme: dark.value ? darkTheme : null }, slots),
  }))
})
```

## Ionic

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { IonicVue } from '@ionic/vue'
import '@ionic/vue/css/core.css'

export const setupVue3 = defineSetupVue3(({ app }) => {
  app.use(IonicVue)
})
```

Restrict [`storyMatch`](../../reference/config.md#storymatch) to your sources, so Histoire doesn't search the native project folders.

## Vue I18n

::: code-group

```ts [histoire.setup.ts]
import { defineSetupVue3 } from '@histoire/plugin-vue'
import { createI18n } from 'vue-i18n'
import messages from './locales'

export const setupVue3 = defineSetupVue3(({ app }) => {
  app.use(createI18n({ legacy: false, locale: 'en', messages }))
})
```

```ts [locales.ts]
export default {
  en: { hello: 'Hello' },
}
```

:::

## Auto-import plugins

Component auto-import plugins (`unplugin-vue-components`, `vite-plugin-vuetify`...) and API auto-import plugins (`unplugin-auto-import`) from your `vite.config` work in stories.

If a plugin writes files (like `.d.ts` declarations) and conflicts with Histoire, exclude it with [`viteIgnorePlugins`](../config.md#ignoring-plugins).

Histoire runs known UI libraries (Vuetify, Quasar, PrimeVue, Element Plus, Ionic, Ant Design Vue) through Vite while collecting stories, so their CSS imports work. For other libraries that import CSS from JavaScript, add them to [`viteNodeInlineDeps`](../../reference/config.md#vitenodeinlinedeps).

## NativeScript

NativeScript-Vue renders native views instead of the DOM, so its components can't render in Histoire. Keep your presentational logic in plain Vue components to write stories for it.
