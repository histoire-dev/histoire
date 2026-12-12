import type { App } from 'vue'
import { defineComponent, h } from 'vue'

/** Nuxt's pages-disabled router exposes a programmatic navigation callback. */
interface RouterLinkSlot {
  /** Follow the resolved destination using the router. */
  navigate: () => Promise<void>
}

/** Leave modified clicks, explicit targets and cancelled actions to the caller. */
function shouldNavigate(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
    return false
  }
  const target = event.currentTarget instanceof Element && event.currentTarget.getAttribute('target')
  return !target || target.toLowerCase() === '_self'
}

/**
 * With pages disabled, Nuxt prevents native navigation on plain links only.
 * Custom slots (including Nuxt UI) pass clicks to navigate like Vue Router.
 * Adapt that callback without changing NuxtLink's external link handling.
 */
export function adaptRouterLink(app: App) {
  const RouterLink = app.component('RouterLink')
  if (!RouterLink || 'useLink' in RouterLink) {
    return
  }
  app._context.components.RouterLink = defineComponent({
    name: 'HistoireRouterLink',
    inheritAttrs: false,
    props: { custom: Boolean },
    setup(props, { attrs, slots }) {
      /** Pass all Nuxt slot fields through, including the resolved route and href. */
      function renderCustom(link: RouterLinkSlot) {
        return slots.default?.({
          ...link,
          /** Keep programmatic navigation when called without a click. */
          async navigate(event?: MouseEvent) {
            if (event && !shouldNavigate(event)) {
              return
            }
            event?.preventDefault()
            return link.navigate()
          },
        })
      }
      return () => h(RouterLink, { ...attrs, custom: props.custom }, props.custom ? { default: renderCustom } : slots)
    },
  })
}
