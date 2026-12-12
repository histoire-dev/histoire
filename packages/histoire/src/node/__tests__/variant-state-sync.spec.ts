import { nextTick as bundledTick, reactive, ref, toRaw } from '@histoire/vendors/vue'
import { describe, expect, it } from 'vitest'
import { nextTick, reactive as storyReactive } from 'vue'
import { _toRawDeep, applyStateToBindings, syncStateBundledAndExternal } from '../../../../histoire-plugin-vue/src/client/app/util.js'
import { applyVariantStateUpdate, createVariantStateSyncGuards, getVariantStateKey } from '../../../../histoire-shared/src/variant-state.js'

describe('variant state sync guards', () => {
  it('apply state to exact variant resolved by id', () => {
    const variants = [
      { id: 'first', state: reactive({ text: 'alpha' }) },
      { id: 'third', state: reactive({ text: 'omega' }) },
    ]
    const guards = createVariantStateSyncGuards()

    const updatedVariant = applyVariantStateUpdate({
      storyId: 'story',
      variantId: 'third',
      state: { text: 'gamma' },
      getVariantById: variantId => variants.find(item => item.id === variantId),
      guards,
    })

    expect(updatedVariant).toBe(variants[1])
    expect(variants[0].state.text).toBe('alpha')
    expect(variants[1].state.text).toBe('gamma')
    expect(guards.consume(getVariantStateKey('story', 'third'))).toBe(true)
    expect(guards.consume(getVariantStateKey('story', 'first'))).toBe(false)
  })

  it('tracks pending sync suppressions per variant key', () => {
    const guards = createVariantStateSyncGuards()
    const firstKey = getVariantStateKey('story', 'first')
    const thirdKey = getVariantStateKey('story', 'third')

    guards.suppress(firstKey)
    guards.suppress(thirdKey)

    expect(guards.consume(firstKey)).toBe(true)
    expect(guards.consume(firstKey)).toBe(false)
    expect(guards.consume(thirdKey)).toBe(true)
  })
})

describe('_toRawDeep', () => {
  it('unwraps nested bundled refs without falling back to external vue helpers', () => {
    const state = reactive({
      nested: {
        label: ref('variant-local'),
      },
    })

    expect(_toRawDeep(state)).toEqual({
      nested: {
        label: 'variant-local',
      },
    })
  })
})

describe('applyStateToBindings', () => {
  it('leaves non-plain objects referenced by story setup bindings untouched', () => {
    class Clock {
      ticks = 1
    }
    const date = new Date(2026, 0, 1)
    const clock = new Clock()
    const bindings = reactive({
      now: { value: date },
      clock,
      state: { count: 1 },
      readonly: {
        get value() { return 'fixed' },
      },
    })

    // Serialized snapshot coming back from the controls: Date and class
    // instances lost their prototype, read-only values are plain data.
    applyStateToBindings(bindings, {
      now: { value: {} },
      clock: { ticks: 5 },
      state: { count: 2 },
      readonly: { value: 'changed' },
    })

    expect(bindings.now.value).toBe(date)
    expect(toRaw(bindings.clock)).toBe(clock)
    expect(clock.ticks).toBe(1)
    expect(bindings.state.count).toBe(2)
    expect(bindings.readonly.value).toBe('fixed')
  })

  it('merges cyclic structured-clone state into cyclic bindings', () => {
    const cycle: Record<string, any> = { label: 'cyclic' }
    cycle.self = cycle
    const bindings = reactive({ cycle, count: 1 })
    const next: Record<string, any> = { label: 'changed' }
    next.self = next

    applyStateToBindings(bindings, { cycle: next, count: 2 })

    expect(bindings.count).toBe(2)
    expect(bindings.cycle.label).toBe('changed')
    expect(toRaw(bindings.cycle.self)).toBe(cycle)
  })
})

describe('vue state bridge', () => {
  it('replaces single selection and clears it in both story and controls', async () => {
    const variant = reactive({ selection: { a: true }, label: 'Keep' })
    const story = storyReactive<{ selection: Record<string, boolean> }>({ selection: { a: true } })
    const controls = storyReactive<{ selection?: Record<string, boolean> }>({})
    const bindings = syncStateBundledAndExternal(variant, story, applyStateToBindings)
    const panel = syncStateBundledAndExternal(variant, controls)
    try {
      story.selection = { b: true }
      await nextTick()
      await bundledTick()
      expect(controls.selection).toEqual({ b: true })
      controls.selection = {}
      await nextTick()
      await bundledTick()
      expect(story.selection).toEqual({})
      expect(variant).toEqual({ selection: {}, label: 'Keep' })
    }
    finally {
      panel.stop()
      bindings.stop()
    }
  })

  it('restores a retained selection instead of merging it with fresh story defaults', async () => {
    const variant = reactive({ selection: { a: true } })
    const story = storyReactive<{ selection: Record<string, boolean> }>({ selection: { a: true } })
    const first = syncStateBundledAndExternal(variant, story, applyStateToBindings)
    try {
      story.selection = { b: true }
      await nextTick()
      await bundledTick()
      expect(variant.selection).toEqual({ b: true })
    }
    finally {
      first.stop()
    }

    const fresh = storyReactive({ selection: { a: true }, local: 'Keep' })
    const remount = syncStateBundledAndExternal(variant, fresh, applyStateToBindings)
    try {
      expect(fresh).toEqual({ selection: { b: true }, local: 'Keep' })
    }
    finally {
      remount.stop()
    }
  })

  it('keeps the selected record when a story replaces options that shared it', async () => {
    const first = { label: 'A' }
    const variant = reactive({ options: [first, { label: 'B' }], selected: first })
    const story = storyReactive({ options: [] as { label: string }[], selected: { label: '' } })
    const bridge = syncStateBundledAndExternal(variant, story, applyStateToBindings)
    try {
      story.options = [{ label: 'B' }, { label: 'A' }]
      await nextTick()
      await bundledTick()
      const expected = { options: [{ label: 'B' }, { label: 'A' }], selected: { label: 'A' } }
      expect(variant).toEqual(expected)
      expect(story).toEqual(expected)
    }
    finally {
      bridge.stop()
    }
  })

  it('keeps the first edit after a snapshot with no reactive changes', async () => {
    const variant = reactive({ options: { enabled: true }, text: 'initial' })
    const story = storyReactive({ options: { enabled: true }, text: 'initial' })
    const bridge = syncStateBundledAndExternal(variant, story, applyStateToBindings)
    try {
      variant.options = { enabled: true }
      await bundledTick()
      story.text = 'edited'
      await nextTick()
      expect(variant.text).toBe('edited')
    }
    finally {
      bridge.stop()
    }
  })
})
