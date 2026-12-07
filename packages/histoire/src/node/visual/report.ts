import type { HistoireVisualRunSummary } from '@histoire/shared'
import { withVisualCacheLock } from './cache-lock.js'
import { listVisualFiles, safeVisualRead, safeVisualWrite } from './files.js'
import { renderVisualReport } from './report-html/render.js'

export { renderVisualReport }

/** Persist detached JSON and offline image review after completion or cancellation. */
export async function writeVisualReport(root: string, run: HistoireVisualRunSummary): Promise<void> {
  return withVisualCacheLock(root, `report-write:${run.id}`, async () => {
    const { readVisualEvidence } = await import('./recovery.js')
    const results = []
    for (const result of run.results) {
      const retained = await readVisualEvidence(root, run.id, result.id)
      // A delayed live summary cannot undo approval persisted by another review session.
      results.push(retained?.result.approved && retained.result.currentHash === result.currentHash ? retained.result : result)
    }
    await persistReport(root, { ...run, results, ok: run.state === 'completed' && results.length === run.total && results.every(result => result.status === 'passed' || result.approved) })
  })
}

/** Caller holds per-run report lock across read and publication. */
async function persistReport(root: string, run: HistoireVisualRunSummary): Promise<void> {
  await safeVisualWrite(root, run.reportPath, JSON.stringify(run, null, 2))
  await safeVisualWrite(root, run.htmlPath, renderVisualReport(run))
}

/** Approval updates original run report without claiming interrupted jobs completed. */
export async function refreshRecoveredVisualReport(root: string, evidence: import('./recovery.js').VisualEvidence): Promise<void> {
  await withVisualCacheLock(root, `report-write:${evidence.run.id}`, async () => {
    const { readVisualEvidence } = await import('./recovery.js')
    const results = []
    for (const name of await listVisualFiles(root, `.histoire/visual/runs/${evidence.run.id}/results`)) {
      if (!/^[a-f0-9]{64}\.json$/.test(name)) continue
      const entry = await readVisualEvidence(root, evidence.run.id, name.slice(0, -5))
      if (entry) results.push(entry.result)
    }
    const reportPath = `.histoire/visual/runs/${evidence.run.id}/report.json`
    const previous = await safeVisualRead(root, reportPath)
    const previousState = previous && JSON.parse(previous.toString()).state
    const state = ['completed', 'cancelled'].includes(previousState) ? previousState : evidence.run.state
    await persistReport(root, { ...evidence.run, state, reportPath, htmlPath: `.histoire/visual/runs/${evidence.run.id}/index.html`, results, ok: state === 'completed' && results.length === evidence.run.total && results.every(result => result.status === 'passed' || result.approved) })
  })
}
