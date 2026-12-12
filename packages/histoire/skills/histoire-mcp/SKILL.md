---
name: histoire-mcp
description: Connect to Histoire MCP, find stories, read source and docs, inspect rendered variants, capture screenshots or run story tests through MCP.
---

# Inspect a Histoire book

Reuse a configured client. For local HTTP, use the MCP URL printed by `pnpm exec histoire dev` (usually `http://127.0.0.1:6007/mcp`). The book uses a different port. Keep any `HISTOIRE_MCP_TOKEN` in the environment and configure bearer authentication through the client. For stdio, launch the project's `node_modules/histoire/bin.mjs` with Node and arguments `mcp --root <absolute-project-directory>`.

## Resolve the target without a browser

1. Call `histoire_get_project`. Check capabilities and diagnostics. Wait for `status: "ready"` before querying the catalog.
2. Call `histoire_list_stories` with an optional `query`, follow `nextCursor` with unchanged filters, then use `histoire_get_story` for variant metadata. Copy exact IDs, including generated ones.
3. Use `histoire_get_docs` or `histoire_get_source` for content. Follow `nextOffset` or `nextLine`. Use `histoire_get_preview` for a shareable `storyUrl`.
4. Pass the catalog revision as `expectedRevision` on detail reads and the capture request so a hot reload cannot silently change your target. Refresh the catalog on `STALE_REVISION` or `CURSOR_EXPIRED`.

## Run a browser operation

Inspection mounts a fresh variant. Unsaved controls or events in an existing browser require a connected Devframe session. If browser execution is unavailable, check project capabilities and run `pnpm exec histoire screenshot-setup --check` locally. Story tests also require the project's Vitest browser provider.

Choose the tool for the question:

- `histoire_inspect_variant` for state and available prop metadata.
- `histoire_inspect_dom` for structure and geometry, `histoire_inspect_accessibility` for an ARIA snapshot.
- `histoire_get_runtime_diagnostics` for startup failures. Check `previewReady` and captured errors even if the operation completed.
- `histoire_capture_screenshot` for a PNG or `histoire_run_tests` for test results.

For one variant send `storyId`, `variantId` and a fresh UUID `requestKey`. If the submission response is lost, retry the identical payload and key in the same session. A new key can start a second job. A changed target under the same key causes `REQUEST_KEY_CONFLICT`. Poll `histoire_get_operation` with the returned `operationId` until `completed`, `failed` or `cancelled`. After `histoire_cancel_operation`, cleanup can still be running.

Read the actual result, including test failures and truncation flags. For a large PNG, call MCP `resources/read` with `result.artifactUri`, decode the base64 blob and check its byte count and SHA-256. Expired results do not prove the job never ran. Avoid repeating side-effectful tests without authorization.
