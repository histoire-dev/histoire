// @vitest-environment jsdom
import type { Story, Variant } from '@histoire/shared'
import type { Vue3StorySetupHandler } from '../../../../histoire-plugin-vue/src/helpers.js'
import { reactive } from '@histoire/vendors/vue'
import { expect, it, vi } from 'vitest'
import { defineComponent, h, ref, resolveComponent } from 'vue'
import { createPreviewHost } from '../../../../histoire-plugin-vue/src/client/app/host.js'

it('seeds the selected child before setup even when setupApp reveals an earlier sibling', async () => {
  const child = defineComponent({
    props: { name: String },
    setup(props) {
      // Like a form that initializes its own draft from the incoming prop once.
      const initial = props.name
      return () => h('output', initial)
    },
  })
  /** Configure once so later visits can restore edited state. */
  const setupApp: Vue3StorySetupHandler = ({ variant }) => {
    if (variant && !variant.state.segment) {
      Object.assign(variant.state, { segment: true, name: 'configured' })
    }
  }
  const component = defineComponent({
    setup(_, { expose }) {
      const segment = ref(false)
      const name = ref('default')
      expose({ segment, name })
      const Story = resolveComponent('Story')
      const Variant = resolveComponent('Variant')
      return () => h(Story, {}, () => [
        segment.value ? h(Variant, { key: 0 }, () => 'Segment') : null,
        h(Variant, { setupApp }, () => h(child, { name: name.value })),
      ])
    },
  })
  const variant: Variant = { id: 'story-0', title: 'Audience', state: reactive({}) }
  const story: Story = { id: 'story', title: 'Story', variants: [variant] }
  story.file = {
    id: 'story',
    supportPluginId: 'vue',
    path: [],
    filePath: 'Example.story.vue',
    source: async () => ({ default: '' }),
    story,
    component,
  }
  const el = document.createElement('div')
  const host = createPreviewHost({
    name: 'InitialState',
    el,
    getStory: () => story,
    getVariant: () => variant,
    renderContext: { mode: 'render', slotName: 'default', currentVariant: variant, externalState: variant.state },
    configureStory: true,
  })
  const warnings = vi.spyOn(console, 'warn')
  try {
    await host.mount()
    expect.soft(el.textContent).toBe('configured')
    variant.state.name = 'retained'
    host.unmount()
    await host.mount()
    expect(el.textContent).toBe('retained')
    expect(warnings.mock.calls.map(([message]) => message).join('\n')).not.toMatch(/Extraneous non-props attributes .*variant/)
  }
  finally {
    warnings.mockRestore()
    host.unmount()
  }
})
