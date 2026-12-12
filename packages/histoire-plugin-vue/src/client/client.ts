export * from './app/index.js'
export * from './codegen.js'

declare module '@histoire/shared' {
  interface StoryMeta {
    hasVariantChildComponents?: boolean
  }
}

/** Read template metadata after the asynchronous story component has mounted. */
export function getSourceLanguage(component: any): string | undefined {
  return (component?.__asyncResolved ?? component)?.__histoireTemplateLang
}
