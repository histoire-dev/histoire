import { describe, expect, it } from 'vitest'
import { bundleCustomIcons } from '../../../../histoire-plugin-nuxt/src/icon.js'

/** A server-provider app with a custom collection and its own client bundle settings. */
function serverIconOptions(clientBundle?: Record<string, unknown>) {
  return { icon: { provider: 'server', fallbackToApi: false, customCollections: [{ prefix: 'my', dir: './icons' }], clientBundle } }
}

describe('plugin-nuxt icon settings', () => {
  it('bundles custom collections of a server provider app, keeping its other settings', () => {
    const options = serverIconOptions({ icons: ['carbon:add'] })
    bundleCustomIcons(options)
    expect(options).toEqual(serverIconOptions({ icons: ['carbon:add'], includeCustomCollections: true }))
  })

  it('keeps custom collections out of the bundle when the app opted out', () => {
    const options = serverIconOptions({ includeCustomCollections: false })
    bundleCustomIcons(options)
    expect(options).toEqual(serverIconOptions({ includeCustomCollections: false }))
  })
})
