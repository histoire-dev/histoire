import type { Plugin } from 'vite'

/** Preserve Pug syntax on compiled components without loading raw story source at runtime. */
export function templateLanguagePlugin(): Plugin {
  return {
    name: 'histoire-plugin-vue:template-language',
    enforce: 'pre',
    async transform(code, id) {
      if (!code.includes('pug') || !/\.vue(?:\?|$)/.test(id) || /[?&]vue(?:&|$)/.test(id)) {
        return
      }
      const { parse } = await import('vue/compiler-sfc')
      if (parse(code, { filename: id }).descriptor.template?.lang === 'pug') {
        // Vue calls custom blocks with the component, regardless of script setup or HMR.
        return `${code}\n<histoire-template lang="js">export default component => { component.__histoireTemplateLang = 'pug' }</histoire-template>`
      }
    },
  }
}
