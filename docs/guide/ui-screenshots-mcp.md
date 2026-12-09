# Canvas screenshots and MCP activity <Badge type="tip" text="1.0-beta.2+" />

Development mode exposes screenshots from the canvas toolbar. Choose selected frames or all story frames, PNG or WebP, and 1×, 2×, or 3× output. Files remain under `.histoire/screenshots/`; recent captures offer **Copy path**. A per-image JSON sidecar records its story and variant for the recent list after restart.

![A single variant at 244% zoom with auto fit sizing](/blog/since-beta-1/canvas.png)

Each request captures up to 64 frames. PNGs show transparent pixels where the canvas uses a checkerboard. Canvas captures and MCP jobs share the server queue, but cancelling a canvas capture cancels only your request. If some frames fail, Histoire keeps the successful captures and reports the failures.

Matrix captures include each cell's displayed props, copied when capture is requested. Later edits cannot change a queued cell's capture. Results retain the cell identity even when several cells share one story and variant.

## Browser setup

Open **Screenshot** in the canvas toolbar to check your browser setup. Capture controls appear when the check passes. Otherwise, follow the setup message: when **Copy command** appears, run the copied command in your terminal, then choose **Check again**. Reopening the menu during a check reuses that check.

The same check is available from the CLI as `histoire screenshot-setup`. See [browser setup](./mcp.md#browser-setup) for the flags, repair steps, and the order in which Histoire picks a browser. Static books do not expose screenshot controls.

## MCP activity

In the development workbench, open **MCP** in the **AI** tab to see the HTTP endpoint, connections, current operation, and recent calls. Copy the client configuration, or use [stdio](./mcp.md#stdio). See the [MCP server guide](./mcp.md) to set up a client.

Use **Cancel** for a queued or running operation that supports cancellation. Histoire shows the server's response if it rejects cancellation. After acceptance, the operation stays pending until cleanup finishes.

Turn on **Follow** to open the running operation's story and variant. The cursor appears on the matching frame once it is ready and visible. In Matrix, it appears only when Histoire can identify the cell. Turn Follow off to keep activity history without navigating.

Activity shows active work and up to 50 completed calls. If the history exceeds its size limit, the workbench reports how many rows it omitted. Large reads can complete without an activity row.

Activity identifies the tool, its target or client, and its status. Credentials, source text, arguments, and image bytes are excluded from activity. Restarting Histoire clears the activity history.
