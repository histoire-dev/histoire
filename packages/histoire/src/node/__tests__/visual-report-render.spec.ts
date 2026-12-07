import type { HistoireVisualResult, HistoireVisualRunSummary } from '@histoire/shared'
import { expect, it } from 'vitest'
import { renderVisualReport } from '../visual/report.js'

/** Minimal run with the given results. */
function run(results: Partial<HistoireVisualResult>[]): HistoireVisualRunSummary {
  return { id: 'r', platform: 'linux', baselineSource: 'working', state: 'completed', total: results.length, reportPath: '', htmlPath: '', ok: false, results: results.map((result, index) => ({ id: String(index), case: { label: 'Case <b>' }, spec: { id: 'spec' }, status: 'passed', images: {}, workingRevision: null, ...result })) } as unknown as HistoireVisualRunSummary
}

it('escapes labels, counts approved as passed and gates the slider on both images', () => {
  const html = renderVisualReport(run([
    { status: 'changed', approved: true, images: { current: 'c.png' } },
    { status: 'changed', images: { baseline: 'b.png', current: 'c.png', diff: 'd.png' } },
  ]))
  expect(html).toContain('Case &lt;b&gt;')
  expect(html).toContain('1/2 passed')
  expect(html.match(/data-mode="slider"/g)).toHaveLength(1)
})

it('shows an empty state without results', () => {
  expect(renderVisualReport(run([]))).toContain('No results')
})
