import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

/** Runtime packages stay imports: the workbench resolves `vue` and controls to its own copies. */
const EXTERNAL = /^(?:vue|@histoire\/(?:plugin-kit|controls|protocol))(?:\/|$)/

/** Workbench entry compiled ahead of time, so the plugin needs no Vue compiler in projects. */
export default defineConfig({
  plugins: [vue()],
  // Plain CSS: no PostCSS config lookup up the repository tree.
  css: { postcss: {} },
  build: {
    target: 'es2022',
    minify: false,
    lib: { formats: ['es'], entry: { client: 'src/client.ts' } },
    rolldownOptions: { external: id => EXTERNAL.test(id) },
  },
})
