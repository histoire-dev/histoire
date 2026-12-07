/* eslint-disable style/max-statements-per-line, no-control-regex -- compact one-off capture script; strips ANSI escapes */
import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

/**
 * Renders screenshots of the interactive `histoire dev` terminal.
 * The dev command must already run in a tmux session, for example:
 *   tmux new-session -d -s blogcli -x 110 -y 32 'pnpm exec histoire dev --tui --no-mcp'
 * Usage: node scripts/capture-blog-terminal-screenshots.mjs <tmux-session> [post-slug] [workbench-origin]
 */
const requireExample = createRequire(new URL('../examples/vue3/package.json', import.meta.url))
const { chromium } = requireExample('playwright')
const session = process.argv[2] ?? 'blogcli'
const slug = process.argv[3] ?? 'since-beta-1'
const origin = process.argv[4] ?? 'http://127.0.0.1:6218'
const outDir = new URL(`../docs/public/blog/${slug}/`, import.meta.url)
await mkdir(outDir, { recursive: true })

/** Standard 16 color palette (Tokyo Night inspired). */
const PALETTE = ['#15161e', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#a9b1d6', '#414868', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#c0caf5']
const DEFAULT_FG = '#c0caf5'
const DEFAULT_BG = '#1a1b26'

/** Converts an xterm 256 color index to a CSS color. */
function color256(n) {
  if (n < 16) return PALETTE[n]
  if (n >= 232) { const v = 8 + (n - 232) * 10; return `rgb(${v},${v},${v})` }
  const i = n - 16
  const level = v => (v === 0 ? 0 : 55 + v * 40)
  return `rgb(${level(Math.floor(i / 36))},${level(Math.floor(i / 6) % 6)},${level(i % 6)})`
}

/** Escapes text for HTML output. */
const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Converts `tmux capture-pane -e` output (SGR sequences only) to styled HTML lines. */
function ansiToHtml(input) {
  let state = {}
  let html = ''
  const open = () => {
    const { fg, bg, bold, dim, italic, underline, inverse } = state
    const styles = []
    const front = inverse ? (bg ?? DEFAULT_BG) : fg
    const back = inverse ? (fg ?? DEFAULT_FG) : bg
    if (front) styles.push(`color:${front}`)
    if (back) styles.push(`background:${back}`)
    if (bold) styles.push('font-weight:700')
    if (dim) styles.push('opacity:.6')
    if (italic) styles.push('font-style:italic')
    if (underline) styles.push('text-decoration:underline')
    return styles.length ? `<span style="${styles.join(';')}">` : ''
  }
  const apply = (codes) => {
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i]
      if (c === 0) {
        state = {}
      }
      else if (c === 1) {
        state.bold = true
      }
      else if (c === 2) {
        state.dim = true
      }
      else if (c === 3) {
        state.italic = true
      }
      else if (c === 4) {
        state.underline = true
      }
      else if (c === 7) {
        state.inverse = true
      }
      else if (c === 22) { state.bold = false; state.dim = false }
      else if (c === 23) {
        state.italic = false
      }
      else if (c === 24) {
        state.underline = false
      }
      else if (c === 27) {
        state.inverse = false
      }
      else if (c >= 30 && c <= 37) {
        state.fg = PALETTE[c - 30]
      }
      else if (c >= 90 && c <= 97) {
        state.fg = PALETTE[c - 90 + 8]
      }
      else if (c >= 40 && c <= 47) {
        state.bg = PALETTE[c - 40]
      }
      else if (c >= 100 && c <= 107) {
        state.bg = PALETTE[c - 100 + 8]
      }
      else if (c === 39) {
        state.fg = undefined
      }
      else if (c === 49) {
        state.bg = undefined
      }
      else if (c === 38 || c === 48) {
        const key = c === 38 ? 'fg' : 'bg'
        if (codes[i + 1] === 5) { state[key] = color256(codes[i + 2]); i += 2 }
        else if (codes[i + 1] === 2) { state[key] = `rgb(${codes[i + 2]},${codes[i + 3]},${codes[i + 4]})`; i += 4 }
      }
    }
  }
  // Split into SGR sequences and plain text; any other escape sequence is dropped.
  const pattern = /\u001B\[([0-9;:]*)m|\u001B\[[0-9;?]*[A-Za-ln-z]|([^\u001B]+)/g
  for (const match of input.matchAll(pattern)) {
    if (match[2] !== undefined) {
      const style = open()
      html += style ? `${style}${escapeHtml(match[2])}</span>` : escapeHtml(match[2])
    }
    else if (match[1] !== undefined) {
      apply(match[1] === '' ? [0] : match[1].split(/[;:]/).map(Number))
    }
  }
  return html
}

/** Sends keys to the tmux session and returns the rendered pane. */
function capture(keys) {
  if (keys) execFileSync('tmux', ['send-keys', '-t', session, ...keys])
  return execFileSync('tmux', ['capture-pane', '-t', session, '-e', '-p']).toString()
}
/** Waits so the terminal can repaint. */
const settle = ms => new Promise(resolve => setTimeout(resolve, ms))

const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1200, height: 700 }, deviceScaleFactor: 2 })).newPage()
/** Renders a pane to a PNG of the terminal window only. */
async function render(name, pane) {
  await page.setContent(`<body style="margin:0;padding:24px;background:#0d0e14"><pre id="t" style="display:inline-block;margin:0;padding:18px 22px;border-radius:12px;background:${DEFAULT_BG};color:${DEFAULT_FG};font:15px/1.35 'JetBrains Mono','DejaVu Sans Mono',monospace;white-space:pre">${ansiToHtml(pane)}</pre></body>`)
  await page.locator('#t').screenshot({ path: fileURLToPath(new URL(`${name}.png`, outDir)) })
}

/** Startup banner rows from the scrollback, followed by the three status panel rows. */
function bannerPane() {
  const history = execFileSync('tmux', ['capture-pane', '-t', session, '-S', '-', '-e', '-p']).toString().split('\n')
  const strip = line => line.replace(/\u001B\[[0-9;:]*m/g, '')
  const start = history.findIndex(line => strip(line).includes('▄███▀'))
  if (start === -1) throw new Error('Startup banner not found in the terminal history')
  const visible = capture().split('\n').filter(line => strip(line).trim())
  return [...history.slice(start, start + 6), '', ...visible.slice(-3)].join('\n')
}

try {
  // The banner prints once above the first log line, so grab it before clearing the screen.
  await render('cli-banner', bannerPane())
  // `c` clears the log noise so the main screen shows only the status block; `q` leaves a view.
  capture(['c']); await settle(800)
  const steps = [
    ['cli-stories', 'p'],
    ['cli-requests', 'n'],
  ]
  for (const [name, key] of steps) {
    // The requests view lists traffic through the workbench address, so generate some first.
    if (name === 'cli-requests') {
      for (const path of ['/', '/histoire.json', '/story/src-components-basebutton-story-vue', '/missing-page']) await fetch(origin + path).catch(() => {})
    }
    if (key) { capture([key]); await settle(1200) }
    await render(name, capture())
    // Leave the view; the first step is already on the main screen.
    if (key) { capture(['q']); await settle(800) }
  }
}
finally {
  await browser.close()
}
