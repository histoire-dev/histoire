import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { flushMicrotasks } from '../../../histoire/src/node/__tests__/utils/flush.js'
import { job, plan, setup } from './marketplace-install/fixtures.js'
import { stubMarketplaceSession } from './utils/marketplace-transport.js'

vi.mock('virtual:$histoire-config', () => ({ installedPlugins: [{ packageName: '@histoire/plugin-a11y', id: 'a11y' }] }))

beforeEach(stubMarketplaceSession)

const cleanups: (() => unknown)[] = []
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// Entry: real wizard with external channel. Conditional fields, latest diff and exact
// reviewed hash protect against installing obsolete options or bypassing review.
it('replans options after 200 ms, hides dependencies and rejects superseded replies', async () => {
  vi.useFakeTimers()
  const { ready, wrapper, request, channel, button } = setup(cleanups)
  await ready()
  expect(wrapper.text()).toContain('+1 lines')
  expect(wrapper.find('[role="group"][aria-label="Fail tests on"]').exists()).toBe(false)
  await wrapper.get('input[role="switch"]').setValue(true)
  expect(wrapper.get('[role="group"][aria-label="Fail tests on"]').text()).toContain('Critical')
  expect(wrapper.text()).toContain('Fail tests on')
  expect(button('Continue').attributes('disabled')).toBeDefined()
  await vi.advanceTimersByTimeAsync(199)
  expect(channel.sent.filter(item => item.event.endsWith('-plan'))).toHaveLength(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(request().request.options.test).toBe(true)
  const old = request().requestId
  await wrapper.get('input[role="switch"]').setValue(false)
  await vi.advanceTimersByTimeAsync(200)
  expect(request().request.options).not.toHaveProperty('failOn')
  channel.emit('histoire:ui:marketplace-plan-result', { requestId: request().requestId, plan: plan('3') })
  channel.emit('histoire:ui:marketplace-plan-result', { requestId: old, plan: plan('2') })
  await flushMicrotasks(6)
  expect(wrapper.text()).toContain('+3 lines')
  expect(wrapper.text()).not.toContain('HstA11y({ test: true })')
  expect(wrapper.find('[role="group"][aria-label="Fail tests on"]').exists()).toBe(false)
})

it('reviews exact command/files, provenance and preferences, then starts reviewed plan', async () => {
  const { ready, wrapper, request, start } = setup(cleanups)
  await ready()
  await start()
  expect(request('job-start')).toMatchObject({ planId: 'plan-1', hash: 'hash-1' })
  expect(wrapper.get('[aria-live="polite"]').text()).toContain('Installed package')
  expect(wrapper.text()).toContain('35 ms')
  expect(wrapper.text()).toContain('Packages: +1')
})

it('review equals plan and copying switches to manual instructions', async () => {
  const { ready, wrapper, button } = setup(cleanups)
  await ready()
  await button('Continue').trigger('click')
  for (const text of ['pnpm add -D @histoire/plugin-a11y@1.0.0', 'package.json', 'histoire.config.ts', 'Official', 'Published with npm provenance']) expect(wrapper.text()).toContain(text)
  expect(wrapper.get('[role="checkbox"][aria-label="Restart dev server when done"]').attributes('aria-checked')).toBe('true')
  expect(wrapper.text()).toContain('after install')
  await button('Copy commands instead').trigger('click')
  await vi.waitFor(() => expect(wrapper.text()).toContain('Copy all'))
  expect(wrapper.find('[aria-label="Package manager"]').exists()).toBe(true)
})

it('background action leaves job running while returning to All plugins', async () => {
  const { ready, store, start, button, channel } = setup(cleanups)
  await ready()
  await start()
  await button('Run in background').trigger('click')
  expect(store.view.value).toBe('all')
  expect(store.job.value?.status).toBe('running')
  expect(channel.sent.some(item => item.event.endsWith('job-cancel'))).toBe(false)
})

it('recovers progress through job-current after page reload', async () => {
  const { channel, request, wrapper } = setup(cleanups)
  channel.emit('histoire:ui:marketplace-job-state', { requestId: request('job-current').requestId, job: job() })
  await flushMicrotasks(6)
  expect(wrapper.text()).toContain('Packages: +1')
  expect(wrapper.text()).toContain('Loading plugin')
})

it('shows restored failure, copy log, manual recovery and alternative version', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  const { ready, start, channel, wrapper, button, request } = setup(cleanups)
  await ready()
  await start()
  channel.emit('histoire:ui:marketplace-job-state', { job: job({ status: 'failed', failure: { code: 'peer-conflict', message: 'Needs vite ^7', restored: true, leftovers: ['node_modules changed'], suggestion: { version: '0.9.0', reason: 'Supports installed Vite' } } }) })
  await flushMicrotasks(6)
  expect(wrapper.get('[role="alert"]').text()).toContain('Install failed')
  for (const text of ['Needs vite ^7', 'No project files were changed.', 'node_modules changed', 'Install manually', 'Retry']) expect(wrapper.text()).toContain(text)
  await button('Copy log').trigger('click')
  expect(writeText).toHaveBeenCalledWith('Resolving dependencies\nPackages: +1')
  await button('Install 0.9.0 instead').trigger('click')
  await flushMicrotasks(6)
  expect(request().request.version).toBe('0.9.0')
  expect(channel.sent.filter(item => item.event.endsWith('job-start'))).toHaveLength(1)
})

it.each(['stale', 'busy'])('handles %s start rejection without admitting a second job', async (code) => {
  const { ready, button, request, channel, wrapper } = setup(cleanups)
  await ready()
  await button('Continue').trigger('click')
  await button('Install').trigger('click')
  channel.emit('histoire:ui:marketplace-job-state', { requestId: request('job-start').requestId, error: { code: code as 'stale' | 'busy', message: 'Project changed' } })
  await flushMicrotasks(6)
  if (code === 'stale') {
    channel.emit('histoire:ui:marketplace-plan-result', { requestId: request().requestId, plan: plan('2') })
    await flushMicrotasks(6)
    expect(wrapper.text()).toContain('Review updated changes')
    expect(wrapper.text()).toContain('+2 lines')
  }
  else {
    channel.emit('histoire:ui:marketplace-job-state', { requestId: request('job-current').requestId, job: job({ id: '@histoire/plugin-designs' }) })
    await flushMicrotasks(6)
    expect(wrapper.text()).toContain('@histoire/plugin-designs')
    expect(wrapper.text()).toContain('Packages: +1')
  }
})

it('static books go straight to manual, copy all and close with Done', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  const { wrapper, button, store, channel } = setup(cleanups, true)
  await flushMicrotasks(12)
  await vi.waitFor(() => expect(wrapper.text()).toContain('Static build. Run these steps in your project.'))
  expect(wrapper.text()).toContain('Rebuild with histoire build')
  await button('Copy command').trigger('click')
  expect(writeText).toHaveBeenLastCalledWith('npm install -D @histoire/plugin-a11y@1.0.0')
  expect(button('Copied').exists()).toBe(true)
  await button('Copy all').trigger('click')
  expect(writeText.mock.calls.at(-1)![0]).toContain('npm install -D @histoire/plugin-a11y@1.0.0')
  expect(writeText.mock.calls.at(-1)![0]).toContain('HstA11y(')
  await button('Done').trigger('click')
  expect(store.open.value).toBe(false)
  expect(channel.sent.some(item => item.event.endsWith('job-start'))).toBe(false)
})

it('unmount aborts obsolete plan ownership without cancelling server jobs', async () => {
  vi.useFakeTimers()
  const { ready, wrapper, channel } = setup(cleanups)
  await ready()
  await wrapper.get('input[role="switch"]').setValue(true)
  wrapper.unmount()
  // Cross the 200 ms replan debounce: a live owner would send a second plan request.
  await vi.advanceTimersByTimeAsync(220)
  expect(channel.sent.filter(item => item.event.endsWith('-plan'))).toHaveLength(1)
  expect(channel.sent.some(item => item.event.endsWith('job-cancel'))).toBe(false)
  await nextTick()
})

// The server asks the dev proxy for restarts. Without a host it waits on the user, and
// the browser has nothing to send: a repeated snapshot must not trigger any request.
it('shows a manual restart notice when the server has no restart host', async () => {
  const { ready, start, channel, wrapper } = setup(cleanups)
  await ready()
  await start()
  channel.emit('histoire:ui:marketplace-job-state', { job: job({ awaiting: 'restart' }) })
  await flushMicrotasks(6)
  channel.emit('histoire:ui:marketplace-job-state', { job: job({ awaiting: 'restart' }) })
  await flushMicrotasks(6)
  expect(wrapper.get('[role="status"]').text()).toContain('Restart the dev server to finish')
  expect(wrapper.findAll('button').some(item => item.text() === 'Restart now')).toBe(false)
  expect(channel.sent.some(item => item.event.endsWith('job-continue'))).toBe(false)
})

it('continues ask-mode config write through job-continue', async () => {
  const { ready, start, channel, button } = setup(cleanups)
  await ready()
  await start()
  channel.emit('histoire:ui:marketplace-job-state', { job: job({ awaiting: 'continue' }) })
  await flushMicrotasks(6)
  await button('Restart now').trigger('click')
  expect(channel.sent.filter(item => item.event.endsWith('-job-continue'))).toEqual([{ event: 'histoire:ui:marketplace-job-continue', value: { jobId: 'job-1' } }])
})

it('opens actual plugin pane only after successful load, with npm-to-plugin identity mapping', async () => {
  const { ready, start, channel, button, store, targets } = setup(cleanups, false, true)
  await ready()
  await start()
  expect(button('Open pane').attributes('disabled')).toBeDefined()
  channel.emit('histoire:ui:marketplace-job-state', { job: job({ status: 'succeeded', steps: [{ id: 'load', state: 'done' }], contributions: [] }) })
  await flushMicrotasks(12)
  await vi.waitFor(() => expect(button('Open pane').attributes('disabled')).toBeUndefined())
  await button('Open pane').trigger('click')
  expect(targets.pane).toHaveBeenCalledExactlyOnceWith('a11y:issues')
  expect(store.open.value).toBe(false)
})

it('manual manager tabs switch command and support keyboard navigation', async () => {
  const { wrapper, button } = setup(cleanups, true)
  await vi.waitFor(() => expect(wrapper.text()).toContain('Copy all'))
  const tabs = wrapper.findAll('[role="tab"]')
  expect(tabs.map(tab => tab.text())).toEqual(['npm', 'pnpm', 'yarn', 'bun'])
  await button('yarn').trigger('click')
  expect(wrapper.get('[role="tabpanel"]:not([hidden])').text()).toContain('yarn add -D @histoire/plugin-a11y@1.0.0')
  await button('yarn').trigger('keydown', { key: 'ArrowRight' })
  expect(wrapper.get('[role="tabpanel"]:not([hidden])').text()).toContain('bun add -d @histoire/plugin-a11y@1.0.0')
  expect(document.activeElement).toBe(button('bun').element)
})

it('all field kinds reach exact plan options and manual snippets without reactive values', async () => {
  const { ready, wrapper, channel, request, button } = setup(cleanups)
  await ready()
  await wrapper.get('input[role="switch"]').setValue(true)
  await button('Critical').trigger('click')
  await wrapper.get('button[aria-label="Rule set"]').trigger('click')
  await vi.waitFor(() => expect(document.querySelector('[role="option"]:last-child')?.textContent).toContain('WCAG AAA'), { timeout: 4000 })
  ;(document.querySelector('[role="option"]:last-child') as HTMLElement).click()
  await wrapper.get('input[type="text"]').setValue('Accessibility report')
  await wrapper.get('textarea').setValue('.ignored\n#skip')
  await vi.waitFor(() => expect(request().request.options).toEqual({ test: true, failOn: 'critical', rules: 'aaa', name: 'Accessibility report', skip: ['.ignored', '#skip'] }), { timeout: 4000 })
  channel.emit('histoire:ui:marketplace-plan-result', { requestId: request().requestId, plan: plan('2') })
  await flushMicrotasks(6)
  await button('Continue').trigger('click')
  await button('Copy commands instead').trigger('click')
  await vi.waitFor(() => expect(wrapper.text()).toContain('Copy all'))
  expect(wrapper.text()).toContain('Accessibility report')
  expect(wrapper.text()).toContain('.ignored')
})

it('failed jobs retry through fresh review and retain manual recovery', async () => {
  const { ready, start, channel, button, wrapper, request } = setup(cleanups)
  await ready()
  await start()
  const failed = job({ status: 'failed', failure: { code: 'network', message: 'Connection lost', restored: false, leftovers: [] } })
  channel.emit('histoire:ui:marketplace-job-state', { job: failed })
  await flushMicrotasks(6)
  expect(wrapper.text()).not.toContain('No project files were changed.')
  await button('Retry').trigger('click')
  channel.emit('histoire:ui:marketplace-job-state', { job: failed })
  channel.emit('histoire:ui:marketplace-plan-result', { requestId: request().requestId, plan: plan('2') })
  await flushMicrotasks(6)
  expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  expect(channel.sent.filter(item => item.event.endsWith('job-start'))).toHaveLength(1)
  await button('Install').trigger('click')
  expect(request('job-start')).toMatchObject({ planId: 'plan-2', hash: 'hash-2' })
  channel.emit('histoire:ui:marketplace-job-state', { requestId: request('job-start').requestId, job: { ...failed, jobId: 'job-2' } })
  await flushMicrotasks(6)
  await button('Install manually').trigger('click')
  await vi.waitFor(() => expect(wrapper.text()).toContain('Copy all'))
})

it('restart checkbox replans policy before allowing reviewed plan admission', async () => {
  vi.useFakeTimers()
  const { ready, wrapper, button, channel, request } = setup(cleanups)
  await ready()
  await button('Continue').trigger('click')
  await wrapper.get('[role="checkbox"][aria-label="Restart dev server when done"]').trigger('click')
  expect(wrapper.text()).toContain('Planning changes')
  await vi.advanceTimersByTimeAsync(200)
  expect(request().request.prefs.afterInstall).toBe('ask')
  channel.emit('histoire:ui:marketplace-plan-result', { requestId: request().requestId, plan: plan('2') })
  await flushMicrotasks(6)
  expect(wrapper.get('[role="checkbox"][aria-label="Restart dev server when done"]').attributes('aria-checked')).toBe('false')
  await button('Install').trigger('click')
  expect(request('job-start')).toMatchObject({ planId: 'plan-2', hash: 'hash-2' })
  channel.emit('histoire:ui:marketplace-job-state', { requestId: request('job-start').requestId, job: job() })
})
