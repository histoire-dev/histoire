# Troubleshooting

## Dev console falls back to plain output

The interactive panel needs a TTY for stdin and stdout, raw input, and at least 40 columns by 10 rows. On non-Windows systems it also needs a usable `TERM`. CI and an attached Node inspector disable automatic activation. Match your setup to one of these cases.

- Piped output or a task runner without a TTY: run the command in a real terminal.
- Small window: enlarge it. The panel returns by itself.
- CI or debugger: pass `--tui` to force the panel. This does not bypass a missing TTY or small terminal.
- Panel unwanted: pass `--no-tui` or set `HISTOIRE_TUI=plain`.

Invalid `HISTOIRE_TUI` values fail at startup; use `plain`, `auto` or `1`.

Copy shortcuts (`y`, `Y`) use `pbcopy`, `clip`, `wl-copy`, `xclip` or `xsel` when available. Otherwise Histoire sends an OSC 52 request on an interactive terminal; the terminal must allow it (over SSH or tmux you may need to enable clipboard passthrough). Very large copies can exceed the OSC 52 size limit. If copying fails, the console says so and nothing is copied.

Terminal behavior is verified on Linux only.

### Retention limits

The console keeps the latest 2,000 log entries (2 MiB), 500 HTTP requests and 20 completed test runs (8 MiB). Older entries are dropped and the views show how many were omitted. Test results from a run that finished before a restart stay readable as historical; pages not fetched before the old runtime ended are unavailable, and Histoire does not rerun tests to recover them.

## Chrome tabs crash on Linux with Flatpak

A tab can turn blank or unresponsive while you scroll or pan the canvas when Flatpak Chrome's sandboxed processes inherit a low file descriptor limit (soft limit `1024`). Histoire mounts and unmounts story frames as you move, which opens many IPC handles. A debugger may report `Render process gone`.

Check the limit of the Flatpak portal on the host:

```bash
prlimit --pid "$(systemctl --user show flatpak-portal.service --property=MainPID --value)" --nofile
```

If the soft limit is low, raise it with a systemd drop-in at `~/.config/systemd/user/flatpak-portal.service.d/90-nofile.conf`. Keep the hard limit you observed after the colon.

```ini
[Service]
LimitNOFILE=65536:524288
```

Run `systemctl --user daemon-reload`, then save your work, fully quit Chrome and reopen it so its processes inherit the new limit. Do not restart the portal while Flatpak apps are running. To undo, delete the drop-in and reload the configuration.

A low limit is not the only possible cause of a crash. If tabs still fail with a higher limit, open an issue with your Chrome version, the live limits (`prlimit --nofile` on the Chrome processes) and reproduction steps. [`ui.frameBudget`](../reference/config.md#ui-framebudget) (default `6`) caps live frames but does not fix a low limit.
