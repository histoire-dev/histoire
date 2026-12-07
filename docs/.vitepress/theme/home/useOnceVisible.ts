import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Runs `start` once, the first time at least 40% of the element is on screen,
 * so scripted animations play when the visitor reaches them. Without IntersectionObserver it starts at once.
 * @param el Element to watch
 * @param start Callback that starts the animation
 */
export function useOnceVisible(el: Ref<HTMLElement | null>, start: () => void) {
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    const target = el.value
    if (!target) return
    if (typeof IntersectionObserver === 'undefined') {
      start()
      return
    }
    observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer?.disconnect()
      start()
    }, { threshold: 0.4 })
    observer.observe(target)
  })
  onBeforeUnmount(() => observer?.disconnect())
}
