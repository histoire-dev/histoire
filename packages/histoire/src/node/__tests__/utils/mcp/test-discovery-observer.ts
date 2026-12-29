import type { HistoireProjectTestCollectionResult } from '@histoire/protocol'

/** Exercise explicit plugin discovery independently of the run-only Tests pane. */
export async function collectPluginTests(page: any, options: { force?: boolean, storyId?: string } = {}, timeoutMs = 20_000): Promise<HistoireProjectTestCollectionResult> {
  await page.waitForFunction('!!window.__HST_PLUGIN_API__')
  return page.evaluate(({ options, timeoutMs }) => {
    const host = window as any
    const discovered = host.discovered = []
    return host.__HST_PLUGIN_API__.sendEvent('collectStoryTests', options, undefined, (progress) => {
      host.discoveryRun = progress.execution.runId
      discovered.push(...progress.variants)
    }, { timeoutMs })
  }, { options, timeoutMs })
}
