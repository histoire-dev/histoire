import type { UiAgentConfigOptions } from '@histoire/shared'
import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { HistoireProvider } from '@histoire/vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import SessionPicker from '../../../histoire-app/src/app/components/comments/prompt/SessionPicker.vue'
import SessionSettings from '../../../histoire-app/src/app/components/comments/prompt/SessionSettings.vue'
import { sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { resizeObserverFixture } from './fixtures/resize-observer.js'
import { readyAgents } from './utils/comment-prompt.js'

const config: UiAgentConfigOptions = {
  agentId: 'claude',
  model: { configId: 'model', currentValue: 'opus', options: [{ value: 'opus', label: 'Opus 5.5' }, { value: 'sonnet', label: 'Sonnet 5.5' }] },
  effort: { configId: 'effort', currentValue: 'high', options: [{ value: 'low', label: 'Low' }, { value: 'high', label: 'High' }] },
  mode: { configId: 'mode', currentValue: 'auto', options: [{ value: 'plan', label: 'Plan' }, { value: 'auto', label: 'Auto' }] },
}
const stubs = { BuiltinIcon: true, AgentLogo: true }

describe('agent session chip', () => {
  it('summarizes the chosen model and effort, falling back to the agent defaults', async () => {
    const wrapper = mount(SessionPicker, { props: { agents: readyAgents, agentId: 'claude', config, options: {} }, global: { stubs } })
    try {
      const chip = wrapper.get('button[aria-haspopup="dialog"]')
      expect(chip.text()).toBe('Opus 5.5 · High')
      await wrapper.setProps({ options: { model: 'sonnet', effort: 'low' } })
      expect(chip.text()).toBe('Sonnet 5.5 · Low')
      await wrapper.setProps({ config: undefined })
      expect(chip.text()).toBe('Claude Code')
    }
    finally { wrapper.unmount() }
  })
})

describe('agent session settings', () => {
  it('picks model, effort and mode, resetting effort when the model changes', async () => {
    resizeObserverFixture()
    const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, sourceFixture().adapters)
    const wrapper = mount(HistoireProvider, { props: { session }, attachTo: document.body, slots: { default: () => h(SessionSettings, { agents: readyAgents, agentId: 'claude', config, options: { effort: 'low' } }) }, global: { stubs } })
    try {
      const settings = wrapper.getComponent(SessionSettings)
      for (const [label, choice] of [['Model', 'Sonnet 5.5'], ['Mode', 'Plan'], ['Reasoning effort', 'High']]) {
        const row = settings.findAll('button').find(button => button.element.firstElementChild?.textContent === label)!
        if (label === 'Model') await row.trigger('pointerenter', { pointerType: 'mouse' })
        else await row.trigger('click')
        await nextTick()
        const menu = wrapper.get(`[role="menu"][aria-label="${label}"]`)
        if (label === 'Model') expect(menu.get('[aria-checked="true"]').text()).toBe('Opus 5.5')
        await menu.findAll('[role="menuitemradio"]').find(item => item.text() === choice)!.trigger('click')
        expect(wrapper.find('[role="menu"]').exists()).toBe(false)
        expect(document.activeElement).toBe(row.element)
      }
      expect(settings.emitted('update:options')).toEqual([[{ model: 'sonnet' }], [{ effort: 'low', mode: 'plan' }], [{ effort: 'high' }]])
    }
    finally {
      wrapper.unmount()
      await session.dispose()
      vi.unstubAllGlobals()
    }
  })

  it('only offers switching agents while the conversation is not bound', async () => {
    const wrapper = mount(SessionSettings, { props: { agents: readyAgents, agentId: 'claude', config, options: {} }, global: { stubs } })
    try {
      expect(wrapper.find('button[aria-label="Switch agent"]').exists()).toBe(true)
      await wrapper.setProps({ locked: true })
      expect(wrapper.find('button[aria-label="Switch agent"]').exists()).toBe(false)
      expect(wrapper.text()).toContain('Claude Code')
      await wrapper.setProps({ config: undefined, loading: true })
      await vi.waitFor(() => expect(wrapper.text()).toContain('Loading models…'))
    }
    finally { wrapper.unmount() }
  })
})
