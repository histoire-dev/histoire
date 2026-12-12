<script>
import { onMount, onDestroy, createEventDispatcher } from 'svelte'
import { configureControlsApp } from '@histoire/controls'
import {
  createApp as _createApp,
  h as _h,
  reactive as _reactive,
} from '@histoire/vendors/vue'

export let controlComponent
export let value

const dispatch = createEventDispatcher()

let el

let app

const state = _reactive({})

/** Mirror current framework-owned value and native attributes. */
function updateState (value, attrs) {
  Object.assign(state, {
    value,
    attrs,
  })
}

onMount(() => {
  updateState(value, $$restProps)

  app = _createApp({
    render () {
      const finalListeners = {}
      if (controlComponent.emits) {
        for (const k in controlComponent.emits) {
          const key = Array.isArray(controlComponent.emits) ? controlComponent.emits[k] : k
          const finalKey = key === 'input' ? 'update:modelValue' : key
          finalListeners[`on${finalKey.charAt(0).toUpperCase()}${finalKey.substring(1)}`] = (...args) => {
            if (key === 'update:modelValue') {
              value = args[0]
            } else {
              dispatch(key, ...args)
            }
          }
        }
      }

      return _h(controlComponent, {
        modelValue: state.value,
        ...state.attrs,
        ...finalListeners,
        key: 'component',
      })
    },
  })
  configureControlsApp(app)
  app.mount(el)
})

onDestroy(() => app?.unmount())

$: updateState(value, $$restProps)
</script>

<div bind:this={el}>
  {controlComponent.name}
</div>
