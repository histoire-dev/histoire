/** `icon` options of Nuxt Icon (`@nuxt/icon`) that stories depend on. */
interface IconOptions {
  /** Source for icons missing from the client bundle. */
  provider?: string
  /** App-defined icon sets. */
  customCollections?: unknown[]
  /** Icons available without a server request. */
  clientBundle?: {
    /** Explicit false keeps custom collections out of the book. */
    includeCustomCollections?: boolean
  }
}

/**
 * Bundles custom icon collections in the client when the app uses Nuxt Icon's
 * `server` provider, to call before Nuxt modules are set up. That provider loads
 * them from a Nitro endpoint, which neither Histoire's dev server nor a static
 * book has. The provider itself is kept: another one would send icon names to
 * the Iconify API, even for apps with `fallbackToApi: false`.
 * @param options Loaded Nuxt options, holding the `icon` module options
 */
export function bundleCustomIcons(options: object) {
  const { icon } = options as { icon?: IconOptions }
  if (icon?.provider !== 'server' || !icon.customCollections?.length) {
    return
  }
  icon.clientBundle ??= {}
  icon.clientBundle.includeCustomCollections ??= true
}
