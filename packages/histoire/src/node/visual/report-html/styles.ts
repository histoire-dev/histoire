/** Histoire tokens (light + dark), copied from `histoire-app` tokens so the report matches the Visual pane. */
const TOKENS = `
:root{color-scheme:light dark;--canvas:241 241 243;--surface:255 255 255;--border:228 228 231;--chip:244 244 245;--text:24 24 27;--body:63 63 70;--muted:95 99 112;--accent:5 150 105;--accent-soft:236 253 245;--accent-text:6 95 70;--agent:124 58 237;--agent-text:109 40 217;--agent-soft:245 243 255;--danger:220 38 38;--danger-text:185 28 28;--danger-soft:254 242 242;--warn:180 83 9;--warn-soft:255 247 237;--shadow:0 8px 24px rgb(24 24 27/10%);--font-sans:"Manrope",system-ui,sans-serif;--font-mono:"JetBrains Mono",ui-monospace,monospace}
@media (prefers-color-scheme:dark){:root{--canvas:13 14 17;--surface:22 23 27;--border:38 40 45;--chip:32 34 39;--text:230 231 234;--body:180 184 192;--muted:138 142 151;--accent:52 211 153;--accent-soft:20 55 42;--accent-text:243 244 246;--agent:167 139 250;--agent-text:196 181 253;--agent-soft:38 28 62;--danger:248 113 113;--danger-text:252 165 165;--danger-soft:42 29 31;--warn:251 191 36;--warn-soft:44 36 20;--shadow:0 8px 24px rgb(0 0 0/32%)}}
`

/** Layout and component styles. Colors always go through `rgb(var(--token))`. */
const COMPONENTS = `
*{box-sizing:border-box}
body{margin:0;font:13px/1.5 var(--font-sans);background:rgb(var(--canvas));color:rgb(var(--body));scrollbar-width:thin;scrollbar-color:rgb(var(--border)) transparent}
::selection{background:rgb(var(--accent-soft));color:rgb(var(--accent-text))}
:focus-visible{outline:2px solid rgb(var(--accent));outline-offset:3px}
code,.mono{font-family:var(--font-mono);font-size:11px}
header{display:flex;align-items:center;gap:16px;min-height:60px;padding:0 24px;background:rgb(var(--surface));border-bottom:1px solid rgb(var(--border))}
h1{margin:0;font-size:15px;font-weight:800;color:rgb(var(--text))}
.meta{font-size:11px;color:rgb(var(--muted));display:flex;gap:6px;flex-wrap:wrap;align-items:center}
main{max-width:1280px;margin:0 auto;padding:16px 24px 48px;display:grid;gap:12px}
.summary{display:grid;gap:10px;padding:14px 16px;background:rgb(var(--surface));border:1px solid rgb(var(--border));border-radius:12px;box-shadow:var(--shadow)}
.summary-head{display:flex;align-items:baseline;gap:8px;color:rgb(var(--text));font-weight:700;font-size:14px}
.summary-head span{font-weight:500;font-size:11px;color:rgb(var(--muted))}
.bar{display:flex;height:6px;border-radius:3px;overflow:hidden;background:rgb(var(--chip))}
.bar i{display:block;height:100%}
.bar i[data-tone=accent]{background:rgb(var(--accent))}.bar i[data-tone=agent]{background:rgb(var(--agent))}.bar i[data-tone=danger]{background:rgb(var(--danger))}.bar i[data-tone=warn]{background:rgb(var(--warn))}.bar i[data-tone=muted]{background:rgb(var(--muted))}
.counts{display:flex;gap:16px;flex-wrap:wrap;font-size:12px}
.counts span{display:inline-flex;gap:6px;align-items:center}
.toolbar{display:flex;gap:6px;flex-wrap:wrap}
button{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;font:inherit;font-weight:600;color:rgb(var(--text));background:rgb(var(--surface));border:1px solid rgb(var(--border));border-radius:9px;cursor:pointer;transition:background .15s cubic-bezier(.16,1,.3,1)}
button:hover{background:rgb(var(--chip))}
button[aria-pressed=true]{background:rgb(var(--accent-soft));border-color:rgb(var(--accent));color:rgb(var(--accent-text))}
.toolbar button{background:transparent;border-color:transparent;color:rgb(var(--muted))}
.toolbar button:hover,.toolbar button[aria-pressed=true]{background:rgb(var(--chip));border-color:transparent;color:rgb(var(--text))}
article{background:rgb(var(--surface));border:1px solid rgb(var(--border));border-radius:12px;padding:16px;box-shadow:var(--shadow);display:grid;gap:12px}
article[hidden]{display:none}
.title{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
h2{margin:0;font-size:14px;font-weight:700;color:rgb(var(--text))}
.icon[data-tone=accent],.badge[data-tone=accent]{color:rgb(var(--accent))}.icon[data-tone=agent]{color:rgb(var(--agent))}.icon[data-tone=danger]{color:rgb(var(--danger))}.icon[data-tone=warn]{color:rgb(var(--warn))}.icon[data-tone=muted]{color:rgb(var(--muted))}
.badge{padding:1px 8px;border-radius:999px;font-size:11px;font-weight:600;background:rgb(var(--chip))}
.badge[data-tone=accent]{background:rgb(var(--accent-soft));color:rgb(var(--accent-text))}.badge[data-tone=agent]{background:rgb(var(--agent-soft));color:rgb(var(--agent-text))}.badge[data-tone=danger]{background:rgb(var(--danger-soft));color:rgb(var(--danger-text))}.badge[data-tone=warn]{background:rgb(var(--warn-soft));color:rgb(var(--warn))}.badge[data-tone=muted]{color:rgb(var(--muted))}
.facts{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:rgb(var(--muted))}
.facts .diff{color:rgb(var(--agent-text))}
.note{margin:0;padding:8px 10px;border-radius:7px;border:1px solid rgb(var(--border));font-size:12px}
.note[data-tone=danger]{background:rgb(var(--danger-soft));color:rgb(var(--danger-text));border-color:rgb(var(--danger)/35%)}
.note[data-tone=warn]{background:rgb(var(--warn-soft));color:rgb(var(--warn));border-color:rgb(var(--warn)/35%)}
.views{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.views label{display:none;align-items:center;gap:8px;font-size:11px;color:rgb(var(--muted))}
article[data-mode=overlay] .views label{display:inline-flex}
input[type=range]{accent-color:rgb(var(--accent))}
.images{display:flex;gap:16px;overflow:auto}
figure{margin:0;min-width:0}
figcaption{margin-bottom:6px;font-size:11px;font-weight:600;color:rgb(var(--muted))}
img{display:block;max-width:100%;height:auto;border:1px solid rgb(var(--border));border-radius:7px;background:rgb(var(--chip))}
.images figure[data-kind=diff],.split,.slider-caption{display:none}
article[data-mode=diff] figure{display:none}article[data-mode=diff] figure[data-kind=diff]{display:block}
article[data-mode=overlay] .images{display:grid}article[data-mode=overlay] figure:not([data-kind=diff]){grid-area:1/1}article[data-mode=overlay] figure[data-kind=current]{opacity:var(--opacity,.5)}
article[data-mode=slider] .images{display:grid;position:relative;width:max-content;max-width:100%}article[data-mode=slider] figure{grid-area:1/1}
article[data-mode=slider] figcaption,article[data-mode=slider] figure[data-kind=diff]{display:none}
article[data-mode=slider] figure[data-kind=current]{clip-path:inset(0 0 0 var(--split,50%))}
article[data-mode=slider] .slider-caption{display:block;font-size:11px;color:rgb(var(--muted))}
article[data-mode=slider] .split{display:block;position:absolute;top:0;bottom:0;left:var(--split,50%);width:12px;margin-left:-6px;cursor:ew-resize;touch-action:none}
.split::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:rgb(var(--accent))}
.split::after{content:'';position:absolute;top:50%;left:3px;width:6px;height:20px;margin-top:-10px;border-radius:3px;background:rgb(var(--accent));box-shadow:0 1px 2px rgb(0 0 0/25%)}
.split:focus-visible{outline:none}.split:focus-visible::after{outline:2px solid rgb(var(--accent));outline-offset:2px}
.empty{display:grid;justify-items:center;gap:6px;margin:48px 16px;color:rgb(var(--muted));font-size:12px}
.empty-badge{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:rgb(var(--chip));color:rgb(var(--muted))}
.empty-title{font-size:14px;font-weight:600;color:rgb(var(--text))}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}
`

/** Full report stylesheet. */
export const REPORT_STYLES = TOKENS + COMPONENTS
