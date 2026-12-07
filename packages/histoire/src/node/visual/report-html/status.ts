import type { HistoireVisualResult } from '@histoire/shared'

/** Visual tone, mapped to `--histoire-*` color tokens in the report stylesheet. */
export type ReportTone = 'accent' | 'agent' | 'danger' | 'warn' | 'muted'

/** Filter bucket shown in the toolbar. */
export type ReportGroup = 'passed' | 'changed' | 'error' | 'other'

/** Display metadata for one result. */
export interface ReportStatus {
  /** Visible label. */
  label: string
  /** Color tone. */
  tone: ReportTone
  /** Filter bucket. */
  group: ReportGroup
  /** Inline SVG path data (16px viewBox). */
  icon: string
}

const ICONS = {
  check: 'M6.5 11.5 3 8l1-1 2.5 2.5L12 4l1 1z',
  close: 'M12 4.7 11.3 4 8 7.3 4.7 4 4 4.7 7.3 8 4 11.3l.7.7L8 8.7l3.3 3.3.7-.7L8.7 8z',
  warning: 'M8 2 1 14h14zm-.6 4h1.2v4H7.4zM8 12.8a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6',
  dash: 'M4 7.4h8v1.2H4z',
}

/** Mirrors the status vocabulary of the app Visual pane. */
export function describeStatus(result: HistoireVisualResult): ReportStatus {
  if (result.approved) return { label: 'Approved', tone: 'accent', group: 'passed', icon: ICONS.check }
  switch (result.status) {
    case 'passed': return { label: 'Passed', tone: 'accent', group: 'passed', icon: ICONS.check }
    case 'changed': return { label: 'Changed', tone: 'agent', group: 'changed', icon: ICONS.close }
    case 'missing': return { label: 'No baseline', tone: 'warn', group: 'other', icon: ICONS.warning }
    case 'incompatible': return { label: 'Incompatible', tone: 'warn', group: 'other', icon: ICONS.warning }
    case 'error': return { label: 'Error', tone: 'danger', group: 'error', icon: ICONS.close }
    default: return { label: 'Cancelled', tone: 'muted', group: 'other', icon: ICONS.dash }
  }
}

/** Small status glyph. */
export function statusIcon(status: ReportStatus): string {
  return `<svg class="icon" data-tone="${status.tone}" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="${status.icon}"/></svg>`
}
