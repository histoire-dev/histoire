import type { Variant } from '@histoire/shared'
import type { ComputedRef, PropType } from 'vue'
import { applyState } from '@histoire/shared'
import { computed, defineComponent, getCurrentInstance, inject, onBeforeUnmount, useAttrs } from 'vue'
import { syncVariantAutoProps } from './auto-props.js'
import { useRenderContext } from './render-context.js'
import { registerSlotState, slotState } from './slot-state.js'
import { toRawDeep } from './util.js'

// const logLocation = location.href.includes('__sandbox') ? '[Sandbox]' : '[Host]'

export default defineComponent({

  name: 'Variant',
  __histoireType: 'variant',

  inheritAttrs: false,

  props: {
    initState: {
      type: Function as PropType<() => any | Promise<any>>,
      default: undefined,
    },

    source: {
      type: String,
      default: undefined,
    },

    responsiveDisabled: {
      type: Boolean,
      default: false,
    },

    /** `undefined` when not set on the variant, so the story value applies. */
    autoPropsDisabled: {
      type: Boolean,
      default: undefined,
    },

    setupApp: {
      type: Function,
      default: undefined,
    },

    meta: {
      type: Object as PropType<Variant['meta']>,
      default: undefined,
    },

    implicit: {
      type: Boolean,
      default: false,
    },
  },

  async setup(props) {
    const attrs = useAttrs() as {
      variant?: Variant
    }
    const vm = getCurrentInstance()
    const story = inject<ComputedRef<any>>('story')
    const implicitState = inject<() => any>('implicitState')
    const storyAutoPropsDisabled = inject<() => boolean | undefined>('storyAutoPropsDisabled', () => undefined)
    const renderContext = useRenderContext()
    let lastPropsTypesSnapshot: string
    let retired = false

    const mountVariant = computed(() => attrs.variant)

    // Lifecycle hooks must register before async initState suspends setup;
    // Vue clears active component context after first await.
    onBeforeUnmount(() => {
      retired = true
    })

    let initialState: Record<string, unknown>
    if (renderContext?.mode !== 'render' && typeof props.initState === 'function' && mountVariant.value) {
      initialState = await props.initState()
      // A conditional variant may have unmounted while its initializer ran.
      if (retired) {
        return
      }
    }

    if (renderContext?.mode !== 'render' && mountVariant.value && implicitState) {
      // Hidden mount pass still needs each variant to start with its own
      // snapshot of story-level exposed/setup/data state so detected controls
      // and props are collected deterministically for every variant.
      applyState(mountVariant.value.state, toRawDeep(implicitState()))
    }

    if (initialState) {
      registerSlotState(mountVariant.value, initialState, implicitState?.() ?? {})
      applyState(mountVariant.value.state, toRawDeep(initialState), true)
    }

    function updateVariant(variant: Variant) {
      Object.assign(variant, {
        slots: () => vm.proxy.$slots,
        source: props.source,
        responsiveDisabled: props.responsiveDisabled,
        // Variant value wins in either direction, otherwise inherit the story's.
        autoPropsDisabled: props.autoPropsDisabled ?? storyAutoPropsDisabled() ?? false,
        setupApp: props.setupApp,
        meta: props.meta,
        configReady: true,
      })

      if (!props.implicit && !story.value?.meta?.hasVariantChildComponents) {
        if (!story.value.meta) {
          story.value.meta = {}
        }

        Object.assign(story.value.meta, {
          hasVariantChildComponents: true,
        })
      }
    }

    function renderVariantSlot(variant: Variant) {
      if (renderContext.slotName === 'controls') {
        return vm.proxy.$slots.controls?.({
          state: slotState(variant, renderContext.externalState),
        }) ?? null
      }

      if (renderContext.slotName !== 'default') {
        return null
      }

      const vnodes = vm.proxy.$slots.default?.({
        state: slotState(variant, renderContext.externalState),
      }) ?? null

      if (vnodes && !variant.autoPropsDisabled) {
        lastPropsTypesSnapshot = syncVariantAutoProps(
          variant,
          vnodes,
          renderContext.externalState,
          lastPropsTypesSnapshot,
        )
      }

      return vnodes
    }

    function syncMountVariantAutoProps(variant: Variant) {
      if (props.implicit || variant.autoPropsDisabled) {
        return
      }

      const vnodes = vm.proxy.$slots.default?.({
        state: slotState(variant, variant.state),
      }) ?? null

      if (vnodes) {
        lastPropsTypesSnapshot = syncVariantAutoProps(
          variant,
          vnodes,
          variant.state,
          lastPropsTypesSnapshot,
        )
      }
    }

    if (mountVariant.value) {
      updateVariant(mountVariant.value)
    }

    return {
      renderContext,
      renderVariantSlot,
      mountVariant,
      syncMountVariantAutoProps,
      updateVariant,
    }
  },

  render() {
    const variant = this.mountVariant

    if (!variant) {
      return null
    }

    this.updateVariant(variant)

    if (this.renderContext?.mode !== 'render') {
      this.syncMountVariantAutoProps(variant)
      return null
    }

    if (this.renderContext.currentVariant?.id !== variant.id) {
      return null
    }

    return this.renderVariantSlot(variant)
  },
})
