/* eslint-disable @typescript-eslint/ban-types */

import type { Vue3StorySetupApi, Vue3StorySetupHandler } from '@histoire/plugin-vue'
import type {
  StoryLayout,
  Story,
  Variant,
  StoryMeta,
  VariantMeta,
  HistoireMatrixDeclaration,
} from '@histoire/shared'
import type {
  HstButton,
  HstButtonGroup,
  HstCheckbox,
  HstCheckboxList,
  HstSwitch,
  HstText,
  HstNumber,
  HstSlider,
  HstTextarea,
  HstSelect,
  HstRadio,
  HstJson,
  HstColorShades,
  HstTokenList,
  HstTokenGrid,
  HstCopyIcon,
  HstColorSelect,
} from '@histoire/controls'

// Utils

declare type NonUndefinedable<T> = T extends undefined ? never : T
declare type TypePropsToRuntimeProps<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? {
    type: import('vue').PropType<NonUndefinedable<T[K]>>
  } : {
    type: import('vue').PropType<T[K]>
    required: true
  }
}

/** Local setup receives the current story and variant along with the shared setup API. */
type VueLocalSetupHandler = (api: Vue3StorySetupApi & { story: Story, variant: Variant }) => ReturnType<Vue3StorySetupHandler>

// <Story>

interface VueStoryProps {
  /**
   * Title of the story.
   */
  title?: string
  /**
   * Id of the story used in the URL. By default, the id is automatically generated from the file path. Setting an id manually will ensure the URL parameter doesn't change with the order of the variants in the story.
   */
  id?: string
  /**
   * Layout of the story.
   */
  layout?: StoryLayout
  /**
   * A function to configure the Vue application. This will be the default for the variants in the story.
   */
  setupApp?: VueLocalSetupHandler
  /**
   * Explicit finite values for props matrix axes. Each axis is an array of strings, numbers, booleans or `null`, or a numeric range `{ min, max, step }`.
   */
  matrix?: HistoireMatrixDeclaration
  /**
   * The id of a group to include the story in.
   */
  group?: string
  /**
   * An Iconify id to customize the story icon in the tree.
   * https://icones.js.org/
   */
  icon?: string
  /**
   * The icon color.
   * Example: `#8B5CF6`
   */
  iconColor?: string
  /**
   * This story will only render a documentation page.
   */
  docsOnly?: boolean
  /**
   * The copyable source code of the story.
   */
  source?: string
  /**
   * Disables the responsive menu and the resize handles, and makes the canvas always fit the available space.
   */
  responsiveDisabled?: boolean
  /**
   * Disables the automatic detection of props of the components in the story.
   */
  autoPropsDisabled?: boolean
  /**
   * Free form meta data.
   *
   * You can type it with:
   *
   * ```ts
   * declare module '@histoire/shared' {
   *    // For both Story and Variant
   *    interface CommonMeta {
   *     myMeta: string
   *    }
   *
   *   // Only for Story
   *   interface StoryMeta {
   *     myMeta: string
   *   }
   * }
   * ```
   */
  meta?: StoryMeta
}

type VueStoryComponent = import('vue').DefineComponent<
TypePropsToRuntimeProps<VueStoryProps>, {}, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').VNodeProps & import('vue').AllowedComponentProps & import('vue').ComponentCustomProps, Readonly<import('vue').ExtractPropTypes<TypePropsToRuntimeProps<VueStoryProps>>> & {}, import('vue').ExtractDefaultPropTypes<TypePropsToRuntimeProps<VueStoryProps>>, import('vue').SlotsType
>

interface VueStoryPropsGeneric<S extends Record<string, any>> {
  initState?: () => S
}

interface VueStoryInternalPropsGeneric<S extends Record<string, any>> {
  readonly $props: {
    /**
     * Function that returns the initial state. Will be used as default value for variants.
     */
    initState?: () => S
  }
  readonly $slots: {
    default: import('vue').Slot<{ state: S }>
    controls: import('vue').Slot<{ state: S }>
  }
}

type VueStoryComponentGeneric = new <S extends Record<string, any> = Record<string, any>>(props: VueStoryPropsGeneric<S>) => VueStoryInternalPropsGeneric<S>;

declare const VueStoryComponent: VueStoryComponent & VueStoryComponentGeneric

declare const MeowVueStoryComponent: import('vue').Component<TypePropsToRuntimeProps<VueStoryProps>>

// <Variant>

interface VueVariantProps {
  /**
   * Title of the variant.
   */
  title?: string
  /**
   * Id of the variant used in the URL. By default, the id is automatically generated with the index of the variant in the list. Setting an id manually will ensure the URL parameter doesn't change with the order of the variants in the story.
   */
  id?: string
  /**
   * A function to configure the Vue application.
   */
  setupApp?: VueLocalSetupHandler
  /**
   * An Iconify id to customize the variant icon in the UI.
   * https://icones.js.org/
   */
  icon?: string
  /**
   * The icon color.
   * Example: `#8B5CF6`
   */
  iconColor?: string
  /**
   * The copyable source code of the variant.
   */
  source?: string
  /**
   * Disables the responsive menu and the resize handles, and makes the canvas always fit the available space.
   */
  responsiveDisabled?: boolean
  /**
   * Disables the automatic detection of props of the components in the story.
   */
  autoPropsDisabled?: boolean
  /**
   * Free form meta data.
   *
   * You can type it with:
   *
   * ```ts
   * declare module '@histoire/shared' {
   *    // For both Story and Variant
   *    interface CommonMeta {
   *     myMeta: string
   *    }
   *
   *   // Only for Variant
   *   interface VariantMeta {
   *     myMeta: string
   *   }
   * }
   * ```
   */
  meta?: VariantMeta
}

type VueVariantComponent = import('vue').DefineComponent<
TypePropsToRuntimeProps<VueVariantProps>, {}, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').VNodeProps & import('vue').AllowedComponentProps & import('vue').ComponentCustomProps, Readonly<import('vue').ExtractPropTypes<TypePropsToRuntimeProps<VueVariantProps>>> & {}, import('vue').ExtractDefaultPropTypes<TypePropsToRuntimeProps<VueStoryProps>>, import('vue').SlotsType
>

interface VueVariantPropsGeneric<S extends Record<string, any>> {
  initState?: () => S
}

interface VueVariantInternalPropsGeneric<S extends Record<string, any>> {
  readonly $props: {
    /**
     * Function that returns the initial state.
     */
    initState?: () => S
  }
  readonly $slots: {
    default: import('vue').Slot<{ state: S }>
    controls: import('vue').Slot<{ state: S }>
  }
}

type VueVariantComponentGeneric = new <S extends Record<string, any> = Record<string, any>>(props: VueVariantPropsGeneric<S>) => VueVariantInternalPropsGeneric<S>;

declare const VueVariantComponent: VueVariantComponent & VueVariantComponentGeneric

// Register global components

declare module 'vue' {
  export interface GlobalComponents {
    Story: typeof VueStoryComponent
    Variant: typeof VueVariantComponent
    // Controls
    HstButton: typeof HstButton
    HstButtonGroup: typeof HstButtonGroup
    HstCheckbox: typeof HstCheckbox
    HstCheckboxList: typeof HstCheckboxList
    HstSwitch: typeof HstSwitch
    HstText: typeof HstText
    HstNumber: typeof HstNumber
    HstSlider: typeof HstSlider
    HstTextarea: typeof HstTextarea
    HstSelect: typeof HstSelect
    HstRadio: typeof HstRadio
    HstJson: typeof HstJson
    HstColorShades: typeof HstColorShades
    HstTokenList: typeof HstTokenList
    HstTokenGrid: typeof HstTokenGrid
    HstCopyIcon: typeof HstCopyIcon
    HstColorSelect: typeof HstColorSelect
  }
}
