/** Escapes text so it can be injected as HTML after highlighting. */
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/**
 * Tiny single-pass highlighter for the HTML, Vue, Svelte and JavaScript snippets on the home page.
 * One pass means later rules never match the markup produced by earlier ones.
 * Colors come from the `--hl-*` variables of the surrounding element.
 */
export function highlight(raw: string): string {
  return escape(raw).replace(/(&lt;\/?)([A-Za-z][\w.]*)|"([^"]*)"|'([^']*)'|([\w:@.-]+)(?==)|\b(import|from|export|default|function|return|const|await|new)\b/g, (_m, open, tag, dq, sq, attr, kw) => {
    if (tag) return `${open}<i class="hl-tag">${tag}</i>`
    if (dq !== undefined) return `"<i class="hl-str">${dq}</i>"`
    if (sq !== undefined) return `'<i class="hl-str">${sq}</i>'`
    if (attr) return `<i class="hl-attr">${attr}</i>`
    return `<i class="hl-kw">${kw}</i>`
  })
}
