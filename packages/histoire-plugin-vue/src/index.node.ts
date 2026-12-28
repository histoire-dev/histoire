import type { Plugin } from 'histoire'

import generateStoryCommand from './commands/generate-story.server.js'
import { collectVaporPlugin } from './util/collect-vapor.js'
import { listComponentFiles } from './util/list-components.js'
import { getStoryReloadSource } from './util/story-reload.js'
import { templateLanguagePlugin } from './util/template-language.js'
import { getUiLibraryInlineDeps } from './util/ui-libraries.js'

export function HstVue(): Plugin {
  return {
    name: '@histoire/plugin-vue',
    metadata: { displayName: 'Vue', icon: 'logo-vue', description: 'Vue 3 story support', docsUrl: 'https://histoire.dev/guide/vue3/getting-started.html', repoUrl: 'https://github.com/histoire-dev/histoire/tree/main/packages/histoire-plugin-vue' },

    defaultConfig() {
      return {
        viteNodeInlineDeps: getUiLibraryInlineDeps(),
        supportMatch: [
          {
            id: 'vue',
            patterns: ['**/*.vue'],
            pluginIds: ['vue3'],
          },
        ],
      }
    },

    config() {
      return {
        vite: {
          plugins: [
            {
              name: 'histoire-plugin-vue',
              enforce: 'post',
              transform(code, id) {
                // Keep bare `vitest` imports intact so Histoire core can remap
                // them during collect-time resolution after Vite normalizes ids.
                if ((this.meta as any).histoire?.isCollecting && id.endsWith('.vue')) {
                  const transformedCode = code
                    ?.replaceAll('_resolveComponent(', '_stubComponent(')

                  return `const _stubComponent = (name) => ['Story','Variant'].some(validName => name.toLowerCase() === validName.toLowerCase()) ? _resolveComponent(name) : ({ render: () => null });${transformedCode ?? ''}`
                }
              },
            },
            collectVaporPlugin(),
            templateLanguagePlugin(),
          ],
        },
      }
    },
    supportPlugin: {
      id: 'vue3',
      moduleName: '@histoire/plugin-vue',
      setupFn: 'setupVue3',
      getStoryReloadSource,
      importStoriesPrepend: `import { defineAsyncComponent as defineAsyncComponentVue3 } from 'vue'`,
      importStoryComponent: (file, index) => `const Comp${index} = defineAsyncComponentVue3(() => import(${JSON.stringify(file.moduleId)}))`,
    },

    commands: [
      generateStoryCommand,
    ],

    async onDevEvent(api) {
      switch (api.event) {
        case 'listVueComponents': {
          return listComponentFiles(api.payload.search, api.getConfig().storyMatch, undefined, api.root)
        }
      }
    },
  }
}

export * from './helpers.js'
