import type { HistoireVisualResult, HistoireVisualRunSummary } from '@histoire/shared'
import type { ReportGroup, ReportTone } from './status.js'
import { escapeHtml } from './html.js'
import { REPORT_SCRIPT } from './script.js'
import { describeStatus, statusIcon } from './status.js'
import { REPORT_STYLES } from './styles.js'

const GROUP_LABELS: Record<ReportGroup, string> = { passed: 'Passed', changed: 'Changed', error: 'Error', other: 'Other' }

/** `W × H` label, with the baseline size when it differs from the current one. */
function dimensions(result: HistoireVisualResult): string {
  const { currentDimensions: current, baselineDimensions: baseline } = result
  if (!current) return ''
  const label = `${current.width} × ${current.height}`
  const differs = baseline && (baseline.width !== current.width || baseline.height !== current.height)
  return differs ? `${label} (baseline ${baseline.width} × ${baseline.height})` : label
}

/** One result card. */
function renderResult(result: HistoireVisualResult): string {
  const status = describeStatus(result)
  // Slider compares baseline and current pixels, so it needs both images.
  const slider = !!result.images.baseline && !!result.images.current
  const diff = result.diffPixels === undefined ? '' : `<span class="mono diff">${result.diffPixels} pixels (${((result.diffPixelRatio ?? 0) * 100).toFixed(3)}%)</span>`
  const size = dimensions(result)
  const mode = (id: string, label: string) => `<button type="button" data-mode="${id}" aria-pressed="${id === 'pair'}">${label}</button>`
  const figures = Object.entries(result.images).map(([kind, name]) => `<figure data-kind="${kind}"><figcaption>${kind === 'baseline' ? 'Baseline' : kind === 'current' ? 'Current' : 'Diff'}</figcaption><img src="images/${escapeHtml(name!)}" alt="${escapeHtml(`${kind} — ${result.case.label}`)}"></figure>`).join('')
  return `<article data-group="${status.group}"><div class="title">${statusIcon(status)}<h2>${escapeHtml(result.case.label)}</h2><code class="mono">${escapeHtml(result.spec.id)}</code><span class="badge" data-tone="${status.tone}">${status.label}</span></div>`
    + `<div class="facts">${diff}${size ? `<span class="mono">${size}</span>` : ''}${result.browserVersion ? `<span class="mono">${escapeHtml(result.browserVersion)}</span>` : ''}</div>${
      result.error ? `<p class="note" data-tone="danger">${escapeHtml(result.error)}</p>` : ''
    }${result.warning ? `<p class="note" data-tone="warn">${escapeHtml(result.warning)}</p>` : ''
    }<div class="views">${mode('pair', 'Side by side')}${mode('diff', 'Diff')}${mode('overlay', 'Overlay')}${slider ? mode('slider', 'Slider') : ''}<label>Opacity <input type="range" min="0" max="100" value="50" aria-label="Overlay opacity"></label></div>${
      slider ? '<p class="slider-caption">Baseline · Current</p>' : ''
    }<div class="images">${figures}${slider ? '<div class="split" role="slider" tabindex="0" aria-label="Baseline and current separator" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div>' : ''}</div></article>`
}

/** Counters, progress bar and status filter. */
function renderSummary(run: HistoireVisualRunSummary): string {
  const groups: Record<ReportGroup, number> = { passed: 0, changed: 0, error: 0, other: 0 }
  for (const result of run.results) groups[describeStatus(result).group]++
  const tones: Record<ReportGroup, ReportTone> = { passed: 'accent', changed: 'agent', error: 'danger', other: 'warn' }
  const total = Math.max(run.total, run.results.length, 1)
  const segments = (Object.keys(groups) as ReportGroup[]).map(group => `<i data-tone="${tones[group]}" style="width:${groups[group] / total * 100}%"></i>`).join('')
  const counts = (Object.keys(groups) as ReportGroup[]).map(group => `<span><svg class="icon" data-tone="${tones[group]}" viewBox="0 0 16 16" width="8" height="8" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/></svg>${GROUP_LABELS[group]} ${groups[group]}</span>`).join('')
  const filters = ['all', 'passed', 'changed', 'error', 'other'].map(id => `<button type="button" data-filter="${id}" aria-pressed="${id === 'all'}">${id === 'all' ? 'All' : GROUP_LABELS[id as ReportGroup]}</button>`).join('')
  return `<section class="summary"><div class="summary-head">${groups.passed}/${run.total} passed<span>${escapeHtml(run.state)}</span></div><div class="bar">${segments}</div><div class="counts">${counts}</div></section><div class="toolbar">${filters}</div>`
}

/** Empty list placeholder, same layout as the app empty state. */
const EMPTY = '<div class="empty" role="status"><div class="empty-badge"><svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 7.4h8v1.2H4z"/></svg></div><div class="empty-title">No results</div></div>'

/** Standalone read-only report never relies on an active development server. */
export function renderVisualReport(run: HistoireVisualRunSummary): string {
  const meta = [run.platform, run.baselineSource].map(escapeHtml).join(' · ')
  const commit = run.baselineCommit ? `<code class="mono">${escapeHtml(run.baselineCommit.slice(0, 8))}</code>` : ''
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Histoire visual results</title><style>${REPORT_STYLES}</style>`
    + `<header><h1>Visual results</h1><div class="meta">${meta} ${commit}</div></header><main>${run.results.length ? renderSummary(run) + run.results.map(renderResult).join('') : EMPTY}</main><script>${REPORT_SCRIPT}</script></html>`
}
