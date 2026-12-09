# Workbench settings <Badge type="tip" text="1.0-beta.2+" />

Open **Settings** from the rail. **General**, **Appearance**, **Viewports**, **Keyboard shortcuts**, **Plugins**, and **About** are available in development and static books. **Tests**, **AI agents (ACP)**, and **MCP server** are available in development. Unavailable settings links open **Appearance**.

Color scheme uses the existing `histoire-color-scheme` preference and updates the owning session. Projects can hide its controls with `theme.hideColorSchemeSwitch`. Density, zoom synchronization, and test watching are local preferences. They never write project files.

Compact density reduces spacing between rows and controls in Settings, rail panes, and the inspector. Text size, canvas content, and keyboard focus stay the same.

Viewport and background edits override project presets locally. Removing a project preset hides it for this browser. **Reset to project** removes that collection's local edits and restores the current project defaults. Toolbar pickers use the same merged collections. A null or omitted viewport height means Auto.

The background picker lists the light and dark checkerboards after the configured colors. **All frames** updates the shared background and clears frame overrides, while **Selected** changes only the selected frame. Shared choices persist in this browser, and frame overrides last for the current canvas. PNG exports and comment captures keep transparent pixels instead of including the pattern.

Project defaults stay live for rows you have not edited, and explicit local edits keep precedence.

If your browser blocks storage, preferences work for the current session. Histoire discards invalid stored preferences and displays a warning.

Default arrangement (`ui.defaultArrange`) supports **Single variant**, **Grid**, and **List**. Explicit story layouts override it, and the URL and remembered view choices take precedence over both.

## Save to project

In development, choose **Save to project** for a supported setting, review the changed lines, and choose **Confirm save**. The server preserves file formatting and applies the edit to the revision you reviewed. If the file changes before the save, Histoire shows a conflict and loads the latest source for review.

Your local overrides stay active until Histoire verifies the saved file. Changes you make after submitting stay local.

Writable options are `responsivePresets`, `backgroundPresets`, `theme.defaultColorScheme`, `ui.defaultArrange`, `agents.presets`, and `agents.permissions`. ACP environment overrides stay user-level and project saves reject them. Density, zoom synchronization, test watching, agent opt-ins, and context preferences remain local.

For imported, computed, and function-only settings, use **Copy snippet** and edit the config manually. If there is no config, Histoire creates one. Histoire validates changes before and after writing. It restores the original config after a failed save if the file still matches. A successful save restarts Histoire once.

## Plugins

The list shows installed versions, required labels, and compatible updates. **Browse marketplace** opens the [plugin marketplace](./plugins/marketplace.md). More actions provides Options, Changelog, Pin version and Remove. Required plugins cannot be disabled or removed. Development enable switches stage changes for **Apply and restart**.

Marketplace preferences are local to this browser and reset with other UI settings:

- **Community plugins**: off by default; permits development-server registry reads for community discovery and release history.
- **Package manager**: automatic detection, or pnpm, npm, Yarn or Bun override.
- **After install**: restart automatically, or ask before continuing the config write/restart.
- **Skip this version**: remembers dismissed update targets per package.

Plugin changes write to `package.json` and the Histoire config; the package manager can also change lockfiles and `node_modules`. Review each change before installation. Static books provide copyable manual commands and config snippets instead of project writes.
