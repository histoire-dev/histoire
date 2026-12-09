# Official plugins

Add a plugin to the `plugins` array of your config, or install it from the [plugin marketplace](./marketplace.md).

## Frameworks

- `@histoire/plugin-vue`: `HstVue()`. Vue 3.
- `@histoire/plugin-nuxt`: `HstNuxt()`. Nuxt 3 and 4.
- `@histoire/plugin-quasar`: `HstQuasar()`. Quasar CLI (Vite).
- `@histoire/plugin-svelte`: `HstSvelte()`. Svelte 4/5 and SvelteKit 2/3.
- `@histoire/plugin-react`: `HstReact()`. React 18 and 19 with the project's JSX plugin.
- `@histoire/plugin-vue-devtools`: `HstVueDevtools()`. Vue DevTools for story frames in development.

## Workbench and testing

- [`@histoire/plugin-a11y`](./a11y.md): `HstA11y()`. axe-core accessibility audits and optional story tests.
- [`@histoire/plugin-designs`](./designs.md): `HstDesigns()`. Compare stories with design files, images or embedded pages.
- `@histoire/plugin-percy`: `HstPercy()`. Visual regression testing with Percy.
- `@histoire/plugin-screenshot`: `HstScreenshot()`. Variant screenshots during builds.

Each package has a README in the [Histoire repository](https://github.com/histoire-dev/histoire/tree/main/packages). To write your own, see [Plugin development](./development.md).
