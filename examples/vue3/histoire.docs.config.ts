import { defineConfig, getDefaultConfig } from 'histoire'
import config from './histoire.config'

/** Public docs book shares real examples without stress and failure fixtures. */
export default defineConfig({
  ...config,
  // The homepage mounts real variants from this book through @histoire/sdk, so the docs origins may embed it.
  embed: {
    enabled: true,
    allowedOrigins: ['https://histoire.dev', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'],
  },
  outDir: '../../docs/public/demo',
  // Hash routing keeps copied story links working on plain static hosts.
  routerMode: 'hash',
  vite: { base: '/demo/' },
  storyMatch: [
    'src/components/{Introduction,BaseButton,CodeGen,Controls,Demo,Docs,EventButton,HeroHeadline,Responsive,PiniaStore,WorkbenchMatrix}.story.vue',
  ],
  storyIgnored: [...getDefaultConfig().storyIgnored, 'src/LongFile*.story.md'],
})
