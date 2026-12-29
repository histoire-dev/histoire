import type { HistoireTestRunSummary } from '@histoire/protocol'
import type { WorkbenchTestsOptions } from '../../../histoire-app/src/app/components/panes/tests/types.js'
import { HistoireSdkError } from '@histoire/protocol'
import { createHistoireSessionWithAdapters } from '@histoire/sdk/internal'
import { HistoireProvider } from '@histoire/vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { createWorkbenchTestsModel, provideWorkbenchTestsModel } from '../../../histoire-app/src/app/components/panes/tests/model.js'
import TestsPanel from '../../../histoire-app/src/app/components/panes/tests/TestsPanel.vue'
import { deferred, sourceFixture } from '../../../histoire-sdk/src/__tests__/fixtures/session.js'

/** Mounts the project Tests pane with its real shared watch-setting owner. */
async function mountPanel(runnable: boolean, options: WorkbenchTestsOptions = {}) {
  const fixture = sourceFixture()
  const session = createHistoireSessionWithAdapters({ url: 'https://book.example/' }, fixture.adapters)
  await session.connect()
  const state = reactive({ watchTests: false })
  const update = vi.fn((patch: { watchTests: boolean }) => Object.assign(state, patch))
  const model = createWorkbenchTestsModel(session, undefined, {
    settings: { state, update },
    ...(runnable ? { run: vi.fn() } : {}),
    ...options,
  })
  const host = defineComponent({
    setup() {
      provideWorkbenchTestsModel(model)
      return () => h(TestsPanel)
    },
  })
  const wrapper = mount(HistoireProvider, {
    attachTo: document.body,
    props: { session },
    slots: { default: () => h(host) },
  })
  return {
    model,
    state,
    update,
    wrapper,
    /** Releases every resource created for this mounted pane. */
    async close() {
      wrapper.unmount()
      model.close()
      await session.dispose()
    },
  }
}

describe('workbench Tests pane watch mode', () => {
  it('toggles Watch mode from its whole row without duplicating switch updates', async () => {
    const test = await mountPanel(true)
    try {
      const row = test.wrapper.get('footer label')
      const input = row.get('input[role="switch"]')

      expect((input.element as HTMLInputElement).checked).toBe(false)
      row.element.click()
      await nextTick()
      expect(test.state.watchTests).toBe(true)
      expect((input.element as HTMLInputElement).checked).toBe(true)
      expect(test.update).toHaveBeenCalledExactlyOnceWith({ watchTests: true })

      await input.setValue(false)
      expect(test.state.watchTests).toBe(false)
      expect(test.update).toHaveBeenLastCalledWith({ watchTests: false })
      expect(test.update).toHaveBeenCalledTimes(2)
    }
    finally {
      await test.close()
    }
  })

  it('keeps Watch mode unavailable when tests cannot run', async () => {
    const test = await mountPanel(false)
    try {
      const row = test.wrapper.get('footer label')
      const input = row.get('input[role="switch"]')

      expect((input.element as HTMLInputElement).disabled).toBe(true)
      row.element.click()
      await nextTick()
      expect(test.state.watchTests).toBe(false)
      expect(test.update).not.toHaveBeenCalled()
    }
    finally {
      await test.close()
    }
  })
})

it('runs from an idle pane, reports actual spec progress and replaces it with results', async () => {
  const gate = deferred<HistoireTestRunSummary>()
  const test = await mountPanel(true, { runProject: async (_, progress) => {
    progress?.({ phase: 'run', completed: 1, total: 2 })
    return gate.promise
  } })
  try {
    expect(test.wrapper.text()).toContain('No tests run')
    await test.wrapper.get('header button').trigger('click')
    await vi.waitFor(() => expect(test.wrapper.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('1'))
    expect(test.wrapper.get('[role="progressbar"]').attributes('aria-valuemax')).toBe('2')
    gate.resolve({ ok: true, total: 1, passed: 1, failed: 0, skipped: 0, errors: [], tests: [
      { storyId: 'a:b', variantId: 'c', id: '0', name: 'works', fullName: 'works', state: 'passed', errors: [] },
    ] })
    await vi.waitFor(() => expect(test.wrapper.get('[aria-label="1 passed"]').text()).toBe('1'))
    expect(test.wrapper.get('[role="progressbar"]').attributes('aria-label')).toBe('Completed tests')
  }
  finally { await test.close() }
})

it('offers dependency setup and allows rerunning directly after installation', async () => {
  let installed = false
  const test = await mountPanel(true, { runProject: async () => {
    if (!installed) throw new HistoireSdkError('DEPENDENCY_MISSING', 'Install browser dependencies in your project.\nnpm install -D playwright')
    return { ok: true, total: 0, passed: 0, failed: 0, skipped: 0, errors: [], tests: [] }
  } })
  try {
    await test.wrapper.get('header button').trigger('click')
    await vi.waitFor(() => expect(test.wrapper.get('[role="alert"] code').text()).toBe('npm install -D playwright'))
    expect(test.wrapper.get('[role="alert"] a').attributes('href')).toBe('https://histoire.dev/guide/testing.html')
    installed = true
    await test.wrapper.get('header button').trigger('click')
    await vi.waitFor(() => expect(test.wrapper.find('[role="alert"]').exists()).toBe(false))
    expect(test.wrapper.text()).toContain('No tests')
  }
  finally { await test.close() }
})
