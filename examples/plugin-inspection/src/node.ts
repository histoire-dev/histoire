// Node entry: loaded from a test project's `histoire.config.*`. Only `workbench` reaches the browser.
import type { Plugin } from 'histoire'
import { fileURLToPath } from 'node:url'
import { INSPECTION_PLUGIN_ID } from './ids.js'

/**
 * Test-only plugin adding the Inspection tab and the Pick element tool to the workbench. It is
 * not part of Histoire: the `inspection` project setting only enables the runtime inspection API
 * these views consume.
 */
export function inspectionPlugin(): Plugin {
  return {
    name: 'histoire-example-plugin-inspection',
    workbench: {
      id: INSPECTION_PLUGIN_ID,
      apiVersion: 1,
      client: fileURLToPath(new URL('./client.js', import.meta.url)),
      devOnly: true,
    },
  }
}
