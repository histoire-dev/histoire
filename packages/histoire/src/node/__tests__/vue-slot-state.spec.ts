// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { createPreviewHost } from '../../../../histoire-plugin-vue/src/client/app/host.js'
import Story from '../../../../histoire-plugin-vue/src/client/app/Story.js'
import Variant from '../../../../histoire-plugin-vue/src/client/app/Variant.js'
import { generateSourceCode } from '../../../../histoire-plugin-vue/src/client/codegen.js'

it('binds only public variant fields to a child and its generated source', async () => {
  const button = defineComponent({
    name: 'BaseButton',
    inheritAttrs: false,
    render() {
      return h('output', JSON.stringify(this.$attrs))
    },
  })
  const component = defineComponent({
    props: { story: Object },
    data: () => ({ text: 'Click me' }),
    render() {
      return h(Story, { story: this.story }, {
        default: () => h(Variant, { initState: () => ({ color: 'red' }) }, {
          default: ({ state }) => h(button, { ...state }),
        }),
      })
    },
  })
  const variant: any = { id: 'one', state: {} }
  const story: any = { id: 'story', variants: [variant], file: { component } }
  const el = document.createElement('div')
  const host = createPreviewHost({
    name: 'SlotState',
    el,
    getStory: () => story,
    getVariant: () => variant,
    renderContext: { mode: 'render', slotName: 'default', currentVariant: variant, externalState: variant.state },
    configureStory: true,
  })
  try {
    await host.mount()
    expect(variant.state.text).toBe('Click me')
    expect(JSON.parse(el.querySelector('output')!.textContent!)).toEqual({ color: 'red' })
    expect(await generateSourceCode(variant)).toMatch(/^<BaseButton color="red"\s*\/>$/)
  }
  finally {
    host.unmount()
  }
})

it('prints Pug bindings and named slots using the current variant state', async () => {
  const variant: any = {
    state: { count: 2 },
    slots: () => ({
      default: ({ state }) => h({ name: 'Counter' }, { count: state.count }, {
        label: () => [h('span', { title: '"quoted"' }, 'Press #{now}')],
      }),
    }),
  }
  expect(await generateSourceCode(variant, 'pug')).toBe(String.raw`Counter(:count="2")
  template(#label="")
    span(title="\"quoted\"") Press &#35;{now}`)
})
