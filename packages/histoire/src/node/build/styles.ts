import type { Rolldown } from 'vite'

/**
 * Resolve stylesheets for Histoire's generated HTML like Vite's HTML plugin.
 * Only static imports belong in the document. Vite loads dynamic CSS with
 * its owning import, so following dynamicImports here would defeat splitting.
 */
export function createEntryStyles(bundle: Rolldown.RolldownOutput) {
  const chunks = new Map(bundle.output.filter(item => item.type === 'chunk').map(chunk => [chunk.fileName, chunk]))
  // With cssCodeSplit disabled Vite emits a single unowned stylesheet.
  const combined = bundle.output.find(item => item.type === 'asset' && item.name === 'style.css')
  if (combined && !Array.from(chunks.values()).some(chunk => chunk.viteMetadata?.importedCss.size)) {
    return () => [combined.fileName]
  }

  /** Visit dependencies before importers, deduplicating shared styles and cycles. */
  return (entry: string) => {
    const seen = new Set<string>()
    const styles = new Set<string>()
    /** Walk the emitted graph in static import order. */
    function visit(file: string) {
      const chunk = chunks.get(file)
      if (!chunk || seen.has(file)) {
        return
      }
      seen.add(file)
      for (const dependency of chunk.imports) {
        visit(dependency)
      }
      for (const css of chunk.viteMetadata?.importedCss ?? []) {
        styles.add(css)
      }
    }
    visit(entry)
    return [...styles]
  }
}
