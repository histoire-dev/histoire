# Third-party visual testing

Histoire has built-in [visual testing](./visual-testing.md). To use a hosted or self-managed service instead, integrate Percy or Lost Pixel with your built book.

## Check a deployed variant on first load {#check-a-deployed-variant}

Before comparing screenshots, check what a reviewer sees when they open a variant link for the first time.

1. Set `embed.enabled: true` in your Histoire config, run `histoire build`, and deploy the full static output under the base path configured in Vite.
2. In the deployed book, right-click the variant and choose [Embed this variant](./embedding.md#embed-selected-variant-or-story). Clear all panels, choose **Open embed**, and copy the URL from the new tab.
3. Open the URL in a fresh browser profile. Check the state defined in the story. Unsaved workbench edits don't carry over. For example, an unavailable checkout variant should show a disabled “Ordering unavailable” button and no “Place order” button.

If the variant doesn't load, check that the URL includes the base path (for example, `/stories/__embed.html`) and that `__sandbox.html` and the built assets load under the same path. A 404 for the optional `histoire-embed-origins.json` file is expected when you haven't configured an override.

## Percy

You need the [Percy CLI](https://docs.percy.io/docs/cli-overview) installed to be able to send snapshots to Percy.

```bash
pnpm add -D @histoire/plugin-percy
```

Add the plugin in histoire config:

```js [histoire.config.js]
import { HstPercy } from '@histoire/plugin-percy'
import { defineConfig } from 'histoire'

export default defineConfig({
  plugins: [
    HstPercy({
      // Options here
    }),
  ],
})
```

Then use the Percy CLI

```bash
# Replace `story:build` with the script to build the stories if you changed it
percy exec pnpm run story:build
```

## Lost Pixel

Lost Pixel is a [modern open-source visual regression testing tool](https://github.com/lost-pixel/lost-pixel) that allows you to run self-hosted visual regression tests. [Lost Pixel Platform](https://lost-pixel.com) is for teams and is a cloud version of visual testing.

### Self-hosted setup

Lost Pixel has first-class Histoire support meaning that you don't need to do much to add visual tests to your app if you have your Histoire book ready!

Start with installing lost-pixel by `npm install lost-pixel` and creating a `lostpixel.config.js|ts` file with following contents.

```ts [lostpixel.config.ts]
import { CustomProjectConfig } from 'lost-pixel'

export const config: CustomProjectConfig = {
  histoireShots: {
    histoireUrl: './.histoire/dist',
  },
  generateOnly: true,
  failOnDifference: true
}
```
**Before running visual tests you need to have your Histoire book built first**.

This setup allows you to run visual tests locally. To test your stories run `npx lost-pixel`

To update the baselines run `npx lost-pixel update`.

### GitHub Actions

To run your tests on CI you can use lost-pixel action utility. If you are running on any other CI provider - lost-pixel is a [docker image](https://hub.docker.com/r/lostpixel/lost-pixel) that is runnable on CI of your choice(only **within GitHub** currently though)

```yaml [.github/workflows/visual.yml]
on: [push]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 22.x
          cache: npm

      - name: Install dependencies
        run: npm install

      - name: Build histoire
        run: npm run story:build

      - name: Lost Pixel
        uses: lost-pixel/lost-pixel@v3.8.0
```

To update baselines locally run `npx lost-pixel docker update`, this will ensure that lost-pixel runs in docker and there are no OS differences in rendering between CI and local tests.

### Lost Pixel Platform

If you have self-hosted version of tests working it is not complicated to migrate to Lost Pixel Platform. Follow [this guide](https://docs.lost-pixel.com/user-docs/setup/lost-pixel-platform) to achieve that.
