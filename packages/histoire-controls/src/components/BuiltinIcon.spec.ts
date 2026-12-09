import { iconExists } from '@iconify/vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BuiltinIcon from './BuiltinIcon.vue'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('builtin icon', () => {
  it('registers the bundled Carbon collection for direct Iconify consumers', () => {
    expect(iconExists('carbon:home')).toBe(true)
  })

  it.each([
    ['carbon:home', 'home'],
    ['mdi:tailwind', 'mdi:tailwind'],
  ])('renders bundled glyph %s locally without network access', (icon, canonical) => {
    const fetch = vi.fn(() => Promise.reject(new Error('Network unavailable')))
    vi.stubGlobal('fetch', fetch)

    const prefixed = mount(BuiltinIcon, { props: { icon } })
    const bare = mount(BuiltinIcon, { props: { icon: canonical } })

    try {
      for (const wrapper of [prefixed, bare]) {
        expect(wrapper.element.tagName).toBe('svg')
        expect(wrapper.element.querySelector('path, g, circle, rect, polygon')).not.toBeNull()
      }
      expect(prefixed.element.innerHTML).toBe(bare.element.innerHTML)
      expect(fetch).not.toHaveBeenCalled()
    }
    finally {
      prefixed.unmount()
      bare.unmount()
    }
  })

  it.each([
    'https://example.test/icon.svg',
    'data:image/svg+xml,%3Csvg/%3E',
    './icons/custom.svg',
    '/icons/custom.svg',
  ])('renders image source %s as an image', (icon) => {
    const wrapper = mount(BuiltinIcon, { props: { icon, size: 24 } })

    expect(wrapper.element.tagName).toBe('IMG')
    expect(wrapper.attributes('src')).toBe(icon)
    expect(wrapper.attributes('alt')).toBe(icon)
    expect(wrapper.attributes('width')).toBe('24')
    expect(wrapper.attributes('height')).toBe('24')
    wrapper.unmount()
  })

  it('lets explicit width and height override the size shorthand', () => {
    const wrapper = mount(BuiltinIcon, {
      props: { icon: 'carbon:home', size: 12, width: 20, height: '1.5em' },
    })

    expect(wrapper.attributes('width')).toBe('20px')
    expect(wrapper.attributes('height')).toBe('1.5em')
    wrapper.unmount()
  })
})
