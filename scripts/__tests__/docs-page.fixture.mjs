import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Turns a markdown heading into the anchor id VitePress generates for it (badge markup excluded). */
function slugify(heading) {
  return heading.replace(/<Badge[^>]*\/>/g, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Matches `<Badge text="..." />` labels in a heading line. */
function badgeTexts(line) {
  return [...line.matchAll(/<Badge[^>]*text="([^"]*)"/g)].map(match => match[1])
}

/**
 * Minimal stand-in for a Playwright page that "renders" the markdown sources of a docs
 * directory: headings expose their anchor id and Badge labels. Supports only the locator
 * shapes used by the docs check scripts.
 * @param {string} docsDir directory holding the markdown sources
 */
export function createDocsPage(docsDir) {
  /** Parsed headings of the current route: `{ level, anchor, badges }`. */
  let headings = []
  const heading = (match, level) => ({ ...match, level })

  /** Builds a locator over the headings selected by `select`. */
  const locatorOf = select => ({
    getByText: text => ({ resolve: () => select().filter(item => item.badges.includes(text)) }),
    resolve: select,
  })

  return {
    /** Loads `<origin>/<route>.html[#anchor]` from its markdown source; a missing file throws like a 404 would. */
    async goto(url) {
      const [path] = new URL(url).pathname.slice(1).split('.html')
      const source = readFileSync(join(docsDir, `${path}.md`), 'utf8')
      headings = source.split('\n').filter(line => /^#{1,6} /.test(line)).map(line => heading({
        anchor: slugify(line.replace(/^#+ /, '')),
        badges: badgeTexts(line),
      }, line.match(/^#+/)[0].length))
    },
    getByRole: (_role, { level }) => locatorOf(() => headings.filter(item => item.level === level)),
    locator: (selector) => {
      const anchor = selector.match(/^#(.+)$|^\[id="(.+)"\]$/)
      const id = anchor?.[1] ?? anchor?.[2]
      return locatorOf(() => headings.filter(item => item.anchor === id))
    },
  }
}

/** Minimal `expect` for the locators produced by `createDocsPage`. */
export function docsExpect(locator) {
  const matches = locator.resolve()
  return {
    async toBeVisible() {
      if (!matches.length) throw new Error('expected locator to be visible, found no element')
    },
    async toHaveCount(count) {
      if (matches.length !== count) throw new Error(`expected ${count} elements, found ${matches.length}`)
    },
  }
}
