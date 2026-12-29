import type { Story } from '@histoire/shared'
import type { PropType as _PropType } from '@histoire/vendors/vue'
import type { StoryOptions, VariantOptions } from './types'
import { defineComponent as _defineComponent } from '@histoire/vendors/vue'

export default _defineComponent({
  name: 'MountStory',

  props: {
    story: {
      type: Object as _PropType<Story>,
      required: true,
    },
  },

  emits: {
    ready: () => true,
  },

  setup(props, { emit }) {
    const options = props.story.file.component as StoryOptions

    let rawVariants: VariantOptions[] = []

    if (options.onMount) {
      rawVariants = [{
        id: '_default',
        title: 'default',
        onMount: options.onMount,
        onMountControls: options.onMountControls,
      }]
    }
    else {
      rawVariants = options.variants
    }

    const { variants, testVariant } = props.story
    for (const [index, variant] of variants.entries()) {
      if (testVariant && testVariant.id !== variant.id) continue
      const rawVariant = rawVariants[index]
      Object.assign(variant, {
        slots: () => ({ default: rawVariant.onMount, controls: rawVariant.onMountControls }),
        source: rawVariant.source ?? options.source,
        responsiveDisabled: rawVariant.responsiveDisabled ?? options.responsiveDisabled,
        autoPropsDisabled: rawVariant.autoPropsDisabled ?? options.autoPropsDisabled,
        setupApp: rawVariant.setupApp ?? options.setupApp,
        configReady: true,
      })
    }

    emit('ready')
  },

  render() {
    return null
  },
})
