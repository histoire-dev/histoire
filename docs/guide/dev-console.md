# Dev console

`histoire dev` opens an interactive panel in supported terminals. Logs scroll above the workbench address, startup progress, story and variant counts, and test activity. Press `?` to see available shortcuts.

![The startup banner and the dev console panel](/blog/since-beta-1/cli-banner.png)

| Key | Action |
| --- | --- |
| `r` / `R` | Restart / fresh restart (ignores the cached catalog and forces dependency optimization once) |
| `o` | Open the workbench |
| `y` | Copy the workbench address |
| `i` | Session information: versions, root, config, counts, addresses, MCP state |
| `l` | Logs |
| `e` | Latest error |
| `n` | HTTP requests through the workbench address since the console started (method, path, status, duration; query strings, headers and WebSocket traffic are not kept) |
| `p` | Stories and variants |
| `t` | Tests, see [Terminal tests](#terminal-tests) |
| `c` | Clear visible output |
| `x` | Delete retained log and request history (test results are kept) |
| `q` | Quit |

In full-screen views, scroll with the arrow keys, `Page Up`, `Page Down`, `Home`, or `End`. Press `/` to search, `Enter` to open an entry, `y` to copy it, or `Y` to copy all filtered entries.

Press `Esc` (or `Enter` again) to return from a log or error detail to its list, or from a list to the main screen. Press `q` to return to the main screen. `Ctrl+C` always quits.

In session information, `Up`/`Down` select an address, `y` copies it, `o` opens it, `r` shows its QR code to scan from a phone and `u` refreshes the runtime facts. Network addresses are listed only when the server listens beyond loopback (`--host`).

In the stories view, `Enter` lists a story's variants and opens a variant in the workbench. `o` opens the selected story or variant, `t` opens Tests for it and runs it, and `u` reloads the catalog.

## Activation

The panel starts automatically outside CI and without a Node inspector. It needs interactive stdin and stdout, raw input, at least 40 columns by 10 rows, and a usable `TERM` on non-Windows systems. To choose a mode explicitly:

- `--tui` forces the panel, ignoring CI and inspector detection. A missing TTY, raw input or terminal size still falls back to plain output.
- `--no-tui` always uses plain output.
- `HISTOIRE_TUI=plain|auto|1` sets the default (`1` forces, `auto` is the default). A flag wins over the variable. Other values fail before the project loads.

If the terminal shrinks below 40 × 10, Histoire switches to plain output and restores the panel when the terminal grows. If the renderer fails, Histoire uses plain output for the rest of the session. On Unix, `Ctrl+Z` restores the terminal and Histoire checks the mode again on resume.

## Plain mode

Plain mode prints the `Histoire:`, `Local:` and `MCP:` address lines, restart and ready lines, and project output, with no control sequences. When stdin is interactive it reads these newline-terminated commands: `help`, `restart`, `restart fresh`, `open`, `tests`, `watch`, `stop`, `quit`. With piped or closed stdin no reader is installed.

## Terminal tests {#terminal-tests}

Press `t` in the dev console to run browser tests without leaving the terminal. Tests use the same isolated runner and queue as the workbench and `histoire test`; they need the [Vitest browser packages](./testing.md#install-vitest-browser-runtime) installed in the project. Histoire never installs them. When they are missing, the console shows the same actionable error as other test entry points.

Left and right select the scope: all stories, the selected story, or the selected variant. Story and variant scopes are available after you pick a target in the stories view (`p`, then `t`, which also runs it) and become unresolved after a restart until the catalog confirms the target.

| Key | Action |
| --- | --- |
| `r` | Run the scope |
| `s` | Stop running tests and disable watch |
| `f` | Show failures only |
| `w` | Toggle watch |
| `Enter` | Case detail |
| `[` / `]` | Step through retained runs |
| `/`, `y`, `Y` | Search, copy selected, copy filtered |

Failed assertions give a completed result with failure counts; they do not fail the dev server or change its exit status. A run cancelled by `s`, a restart or a newer edit stays "cancelling" until browser cleanup finishes. In plain mode, `tests` runs the current scope and prints totals, uncollected stories, run errors and up to 10 failures; `stop` cancels.

### Watch {#watch}

```bash
pnpm histoire dev --test-watch
```

`--test-watch` runs the whole book once collection is ready, then reruns only the stories affected by each edit. Without the flag, watch is off; toggle it with `w` (or `watch` in plain mode). Watch applies to the scope selected when it is enabled; navigating views never retargets it.

Selection is conservative: shared setup files, structural or resolution changes, and parts of the module graph Histoire cannot trace rerun the whole selected scope. Modules known to be unrelated to the scope trigger no run. Edits made during a run cancel it, wait for confirmed cleanup, then run one successor covering the interrupted and new stories.

Watch pauses instead of broadening when the selected story or variant was removed, when collection fails (it resumes after collection completes), and after a runner failure (it resumes on the next edit). When the queue is full it retries with a short backoff. After a runtime restart the retained watch scope runs once the new catalog is ready. Generated output does not trigger runs.
