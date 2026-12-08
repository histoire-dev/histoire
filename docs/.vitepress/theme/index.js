import { Icon } from '@iconify/vue'
import FloatingVue from 'floating-vue'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import BlogList from './BlogList.vue'
import BlogPostMeta from './BlogPostMeta.vue'
import DemoLinks from './DemoLinks.vue'
import DemoPreview from './DemoPreview.vue'
import HomePage from './home/HomePage.vue'
import ImageZoom from './ImageZoom.vue'
import MeetTeam from './MeetTeam.vue'
import SponsorButton from './SponsorButton.vue'
import 'floating-vue/dist/style.css'
import './style/vars.pcss'
import './style/index.pcss'
import './style/workbench.pcss'

export default {
  ...DefaultTheme,
  /** Adds the blog post date line and the click-to-zoom image overlay. */
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(BlogPostMeta),
      'layout-bottom': () => h(ImageZoom),
    })
  },
  /** Preserve built-in components before registering Histoire's docs components. */
  enhanceApp(context) {
    DefaultTheme.enhanceApp?.(context)
    const { app } = context
    app.use(FloatingVue, {
      themes: {
        dropdown: {
          computeTransformOrigin: true,
        },
      },
    })
    app.component('BlogList', BlogList)
    app.component('HomePage', HomePage)
    app.component('Icon', Icon)
    app.component('SponsorButton', SponsorButton)
    app.component('MeetTeam', MeetTeam)
    app.component('DemoPreview', DemoPreview)
    app.component('DemoLinks', DemoLinks)
  },
}
