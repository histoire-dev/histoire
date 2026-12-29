## v1.0.0-beta.9

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.8...v1.0.0-beta.9)

### 🚀 Enhancements

- **threads:** Queue follow-ups and keep streaming replies in view ([79ebac26](https://github.com/Akryum/histoire/commit/79ebac26))
- **agents:** Organize session choices into hover submenus ([e13ff1b4](https://github.com/Akryum/histoire/commit/e13ff1b4))
- **comments:** Drag pinned threads within the viewport ([99c5fdb8](https://github.com/Akryum/histoire/commit/99c5fdb8))
- **canvas:** Center views at actual size and show a pixel grid above 1000% ([67a7e0a2](https://github.com/Akryum/histoire/commit/67a7e0a2))
- **tests:** Discover cases during runs and honor story exclusions across test views ([d28e776a](https://github.com/Akryum/histoire/commit/d28e776a))

### 🔥 Performance

- **tests:** Streamline import warmup and keep generated specs out of Vite watchers ([0dc8ec8f](https://github.com/Akryum/histoire/commit/0dc8ec8f))
- **tests:** Configure only the selected variant across framework adapters ([88df2991](https://github.com/Akryum/histoire/commit/88df2991))

### 🩹 Fixes

- **agents:** Keep ACP setup cancellable without deadlines and reuse model choices ([6fac8ded](https://github.com/Akryum/histoire/commit/6fac8ded))
- **comments:** Keep draft attachment removal visible without hover ([0f8df2d9](https://github.com/Akryum/histoire/commit/0f8df2d9))
- **comments:** Preserve pinned threads across HMR and fit replies to the viewport ([96bf8b6b](https://github.com/Akryum/histoire/commit/96bf8b6b))
- **agents:** Show setup only for new sessions and configuration changes ([40661726](https://github.com/Akryum/histoire/commit/40661726))
- **screenshots:** Capture pinned variants in the active canvas theme ([70d9c300](https://github.com/Akryum/histoire/commit/70d9c300))
- **threads:** Preserve live subscriptions across Vite channel updates ([e4a51b2b](https://github.com/Akryum/histoire/commit/e4a51b2b))
- **vue:** Preserve mounted stories across template hot updates ([83591bd2](https://github.com/Akryum/histoire/commit/83591bd2))
- **threads:** Focus the prompt when opening a conversation ([7ce9682f](https://github.com/Akryum/histoire/commit/7ce9682f))
- **acp:** Reuse installed adapters and keep idle sessions alive ([6607c0cc](https://github.com/Akryum/histoire/commit/6607c0cc))
- **threads:** Remove history limits and show agent-managed compaction ([c00fe695](https://github.com/Akryum/histoire/commit/c00fe695))
- **acp:** Keep compaction visible when activity history fills up ([e93373ff](https://github.com/Akryum/histoire/commit/e93373ff))

### 📖 Documentation

- Clarify agent guidance for preview wording ([e8c34548](https://github.com/Akryum/histoire/commit/e8c34548))

### ✅ Tests

- **dev-proxy:** Check the retired listener on its bound address ([b31c67cd](https://github.com/Akryum/histoire/commit/b31c67cd))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.8

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.7...v1.0.0-beta.8)

### 🩹 Fixes

- **vite:** Allow logo assets from linked support plugins ([7d19d224](https://github.com/Akryum/histoire/commit/7d19d224))
- **collection:** Expose matchMedia on the document's defaultView ([b4b73a00](https://github.com/Akryum/histoire/commit/b4b73a00))
- **nuxt:** Skip deferred prefetch during story collection ([e8889550](https://github.com/Akryum/histoire/commit/e8889550))
- **vite:** Resolve browser entries before the inspector server starts ([2fa06178](https://github.com/Akryum/histoire/commit/2fa06178))
- **ci:** Wait for both packed stories before editing host controls ([8204cbdf](https://github.com/Akryum/histoire/commit/8204cbdf))
- **collection:** Filter jsdom CSS parser errors during metadata collection ([16109bce](https://github.com/Akryum/histoire/commit/16109bce))
- **canvas:** Preserve scroll extent while resizing an overflowing variant ([1da7b3ef](https://github.com/Akryum/histoire/commit/1da7b3ef))
- **workbench:** Handle theme shortcuts across story and controls frames ([25b11bad](https://github.com/Akryum/histoire/commit/25b11bad))
- **canvas:** Prevent outer viewport scrolling during resize ([b26fd8c0](https://github.com/Akryum/histoire/commit/b26fd8c0))
- **collect:** Support CSS feature checks during story collection ([31d8fce8](https://github.com/Akryum/histoire/commit/31d8fce8))
- **nuxt:** Bundle custom icons when using the server provider ([b0c72b50](https://github.com/Akryum/histoire/commit/b0c72b50))
- **markdown:** Render inline docs reliably across hot updates ([13aec0a5](https://github.com/Akryum/histoire/commit/13aec0a5))
- **vite:** Exclude Vike application hooks from Histoire servers and builds ([34e46c92](https://github.com/Akryum/histoire/commit/34e46c92))
- **visual:** Ignore collection cache writes during server restart ([3a15d2de](https://github.com/Akryum/histoire/commit/3a15d2de))

### ✅ Tests

- **mcp:** Wait for initial discovery before timing refresh progress ([9ba679a9](https://github.com/Akryum/histoire/commit/9ba679a9))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.7

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.6...v1.0.0-beta.7)

### 🚀 Enhancements

- **docs:** Restyle docs shell with the workbench design language ([238f45fc](https://github.com/Akryum/histoire/commit/238f45fc))
- **docs:** Switch to local search ([9d1a8545](https://github.com/Akryum/histoire/commit/9d1a8545))
- **docs:** Blog post back button, display font for titles, and nav active state ([83be0218](https://github.com/Akryum/histoire/commit/83be0218))
- **sdk:** Add presets option to hide the controls state toolbar ([6df40ad4](https://github.com/Akryum/histoire/commit/6df40ad4))
- **docs:** Live headline controls, startup screen and latest post on the homepage ([e519c2e1](https://github.com/Akryum/histoire/commit/e519c2e1))
- **docs:** Terminal-style install line and keycap buttons in the homepage hero ([61e4cb5b](https://github.com/Akryum/histoire/commit/61e4cb5b))
- **docs:** Use real workbench icons and loader in homepage demos ([1ded4c38](https://github.com/Akryum/histoire/commit/1ded4c38))
- **measure:** Show margin, border, padding and radius values ([9dd28535](https://github.com/Akryum/histoire/commit/9dd28535))
- **canvas:** Show cached variant DOM snapshots while panning ([c8b8eeeb](https://github.com/Akryum/histoire/commit/c8b8eeeb))
- **skills:** Bundle coding agent guidance with Histoire and framework plugins ([4366fbc6](https://github.com/Akryum/histoire/commit/4366fbc6))

### 🩹 Fixes

- **docs:** Align sidebar titles and separators with item text ([02d42d1b](https://github.com/Akryum/histoire/commit/02d42d1b))
- **docs:** Share nav layout and content width between home and docs ([2ed4545d](https://github.com/Akryum/histoire/commit/2ed4545d))
- **docs:** Center nav search icon and chevron ([0d292a4e](https://github.com/Akryum/histoire/commit/0d292a4e))
- **docs:** Align header controls with outline and style nav dropdowns like sidebar ([c3a2f449](https://github.com/Akryum/histoire/commit/c3a2f449))
- **docs:** Align blog pages with docs layout and fix nav fade and card hover ([9eeb5b07](https://github.com/Akryum/histoire/commit/9eeb5b07))
- **docs:** Hide blog title anchor and align heading anchors ([de3fe1fc](https://github.com/Akryum/histoire/commit/de3fe1fc))
- **ci:** Update BaseButton grid test and ignore optional embed origins 404 ([b3036b0b](https://github.com/Akryum/histoire/commit/b3036b0b))
- **ci:** Build inspection example plugin and show its tab in built workbench ([53cb50fc](https://github.com/Akryum/histoire/commit/53cb50fc))
- **app:** Watch non-ts assets with chokidar 4 ([3285b796](https://github.com/Akryum/histoire/commit/3285b796))
- **ci:** Align docs badge check and MCP guide parsing with restructured docs ([c0d7926a](https://github.com/Akryum/histoire/commit/c0d7926a))
- **ci:** Match docs demo link with keycap hint ([a90d87a4](https://github.com/Akryum/histoire/commit/a90d87a4))
- **docs:** Remove click scale on home email frame and change email ([c48c467c](https://github.com/Akryum/histoire/commit/c48c467c))
- **docs:** Layer floating-vue styles so control menus keep one border ([a9daddf4](https://github.com/Akryum/histoire/commit/a9daddf4))
- **ci:** Restore docs build and stabilize canvas and embed checks ([cab47de6](https://github.com/Akryum/histoire/commit/cab47de6))
- **app:** Allow wheel scrolling in story collection errors ([11d2c600](https://github.com/Akryum/histoire/commit/11d2c600))
- **canvas:** Explain frame status icons on hover and keyboard focus ([40fa1fb9](https://github.com/Akryum/histoire/commit/40fa1fb9))
- **svelte:** Synchronize bound story controls across Svelte 5 frames ([36b485bd](https://github.com/Akryum/histoire/commit/36b485bd))
- **collect:** Recover from late setup files and preserve concurrent story edits ([0cae4e3b](https://github.com/Akryum/histoire/commit/0cae4e3b))
- **tests:** Guide users through missing browser dependencies and collection timeouts ([574e9d15](https://github.com/Akryum/histoire/commit/574e9d15))
- **collect:** Support import-time Web Workers during metadata collection ([34e2e3eb](https://github.com/Akryum/histoire/commit/34e2e3eb))
- **build:** Disable project watchers for one-shot builds ([b298cb08](https://github.com/Akryum/histoire/commit/b298cb08))
- **build:** Preserve source mappings for Vue filenames and development flags ([6c52060c](https://github.com/Akryum/histoire/commit/6c52060c))
- **build:** Load lazy styles with their story chunks ([8d7fe6ec](https://github.com/Akryum/histoire/commit/8d7fe6ec))
- **examples:** Log button clicks in Vue stories ([3aebefb4](https://github.com/Akryum/histoire/commit/3aebefb4))
- **examples:** Show hover and press feedback on ColorButton ([8e0860a6](https://github.com/Akryum/histoire/commit/8e0860a6))
- **nuxt:** Escape CSS paths in generated setup imports ([10191687](https://github.com/Akryum/histoire/commit/10191687))
- **vue:** Resolve Nuxt UI virtual imports in standalone projects ([783b6677](https://github.com/Akryum/histoire/commit/783b6677))
- **nuxt:** Preserve custom link slots and navigate within the story app ([66c094b1](https://github.com/Akryum/histoire/commit/66c094b1))
- **svelte:** Respect explicit $app aliases in nested SvelteKit presets ([96ca324c](https://github.com/Akryum/histoire/commit/96ca324c))
- **markdown:** Discover exact sibling docs for external stories ([b1f21b57](https://github.com/Akryum/histoire/commit/b1f21b57))
- **vue:** Sync selection changes across option replacements and remounts ([85ff8a99](https://github.com/Akryum/histoire/commit/85ff8a99))
- **vue:** Keep implicit bindings out of explicit slot state and generated code ([74994438](https://github.com/Akryum/histoire/commit/74994438))
- **vue:** Preserve conditional variant identity and seed state before child setup ([f71af575](https://github.com/Akryum/histoire/commit/f71af575))
- **tests:** Keep browser dependency install command visible in terminal errors ([fa1c3e0e](https://github.com/Akryum/histoire/commit/fa1c3e0e))
- **build:** Serve variants during capture without reclaiming build output ([081537d3](https://github.com/Akryum/histoire/commit/081537d3))
- **collect:** Preserve resolved ESM entries alongside CommonJS dependencies ([6652f4a3](https://github.com/Akryum/histoire/commit/6652f4a3))
- **collect:** Keep ArrayBuffer in the same realm as typed arrays ([2e0b8def](https://github.com/Akryum/histoire/commit/2e0b8def))
- **nuxt:** Serve and build layer public assets in priority order ([a645ccad](https://github.com/Akryum/histoire/commit/a645ccad))
- **nuxt:** Use the Konva 9 browser entry in client story collection ([c06a2694](https://github.com/Akryum/histoire/commit/c06a2694))
- **svelte:** Sync only writable Svelte 4 story bindings ([24d05a2b](https://github.com/Akryum/histoire/commit/24d05a2b))
- **collect:** Expose a module entry URL for Webpack asset resolution ([42272ecc](https://github.com/Akryum/histoire/commit/42272ecc))
- **app:** Let stories inherit their own document font ([5f4f4c26](https://github.com/Akryum/histoire/commit/5f4f4c26))
- **app:** Load SVG logos as image URLs across framework loaders ([1b1c47d1](https://github.com/Akryum/histoire/commit/1b1c47d1))
- **shared:** Make the type-only Vite peer optional ([88e148d5](https://github.com/Akryum/histoire/commit/88e148d5))
- **theme:** Preserve CSS variable colors and alpha across providers ([b0b2767f](https://github.com/Akryum/histoire/commit/b0b2767f))
- **vue:** Generate dynamic source in the story’s Pug template language ([8d4d62c5](https://github.com/Akryum/histoire/commit/8d4d62c5))

### 📖 Documentation

- Add React story components to API reference ([2c80dd6f](https://github.com/Akryum/histoire/commit/2c80dd6f))
- **blog:** Update since-beta-1 post to beta.6 ([0b00050b](https://github.com/Akryum/histoire/commit/0b00050b))
- Restructure guide and reference, add mocking guide, code-group file tabs and new navigation ([fd26a3fb](https://github.com/Akryum/histoire/commit/fd26a3fb))
- Explain how to check a deployed variant on first load ([2b455d90](https://github.com/Akryum/histoire/commit/2b455d90))
- **vue:** Explain the Vite plugin needed to compile Vue stories ([dd5c6f6f](https://github.com/Akryum/histoire/commit/dd5c6f6f))
- **nuxt:** Preserve generated TypeScript includes for auto-imports ([970b71e8](https://github.com/Akryum/histoire/commit/970b71e8))

### ✅ Tests

- **mcp:** Update discovery inventory counts for HeroHeadline story ([99c99180](https://github.com/Akryum/histoire/commit/99c99180))
- **cypress:** Replace presentation specs with behavior specs and split regressions by topic ([471c41da](https://github.com/Akryum/histoire/commit/471c41da))
- **vue:** Drop timing sleeps and implementation-coupled assertions, share fixtures ([666abdc5](https://github.com/Akryum/histoire/commit/666abdc5))
- **histoire:** Replace sleeps with fake timers, dedupe harnesses, split large specs ([d19389a1](https://github.com/Akryum/histoire/commit/d19389a1))
- **scripts:** Add check-docs release badge tests ([a37d929a](https://github.com/Akryum/histoire/commit/a37d929a))
- Tighten assertions and remove presentation tests across packages ([537b11c8](https://github.com/Akryum/histoire/commit/537b11c8))
- **embed:** Wait for markdown fences after navigation ([4e1bd72d](https://github.com/Akryum/histoire/commit/4e1bd72d))

### 🎨 Styles

- **docs:** Increase spacing in the homepage hero ([4a664c51](https://github.com/Akryum/histoire/commit/4a664c51))
- **docs:** Space top nav buttons evenly ([b934a595](https://github.com/Akryum/histoire/commit/b934a595))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.6

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.5...v1.0.0-beta.6)

### 🚀 Enhancements

- **plugin-kit:** ⚠️  Add frame inspection handle, move Inspection tab to an example plugin ([0d0ddcfb](https://github.com/Akryum/histoire/commit/0d0ddcfb))

### 🩹 Fixes

- **docs:** Flatten hero demo window, drop auto props on playground story ([fd44ae6f](https://github.com/Akryum/histoire/commit/fd44ae6f))
- **embed:** Render controls surface select dropdowns by default ([133d631a](https://github.com/Akryum/histoire/commit/133d631a))
- **docs:** Use one surface color for the homepage live panel ([577da8d0](https://github.com/Akryum/histoire/commit/577da8d0))
- **embed:** Keep color-scheme off story sandbox documents ([2c65eada](https://github.com/Akryum/histoire/commit/2c65eada))

### 📖 Documentation

- Use native Vue components on homepage, document controls dropdowns ([af393680](https://github.com/Akryum/histoire/commit/af393680))
- Document frame inspection and the Inspection tab move ([d719b832](https://github.com/Akryum/histoire/commit/d719b832))

#### ⚠️ Breaking Changes

- **plugin-kit:** ⚠️  Add frame inspection handle, move Inspection tab to an example plugin ([0d0ddcfb](https://github.com/Akryum/histoire/commit/0d0ddcfb))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.5

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.4...v1.0.0-beta.5)

### 🩹 Fixes

- **app:** Remove matrix "Add visual case" buttons, polish embed controls ([528f499d](https://github.com/Akryum/histoire/commit/528f499d))
- **app:** Align viewport menu and trigger icons ([1fb0f5ac](https://github.com/Akryum/histoire/commit/1fb0f5ac))
- **app:** Remove base props summary from matrix axis bar ([a842ce52](https://github.com/Akryum/histoire/commit/a842ce52))

### 📖 Documentation

- **blog:** Update post to cover beta.4 ([538c04b3](https://github.com/Akryum/histoire/commit/538c04b3))
- New homepage, migration guide, docs audit fixes ([81328602](https://github.com/Akryum/histoire/commit/81328602))

### 🏡 Chore

- Enforce lint before commit and release ([d74142dd](https://github.com/Akryum/histoire/commit/d74142dd))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.4

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.3...v1.0.0-beta.4)

### 🚀 Enhancements

- **visual:** Restyle HTML report to match Histoire UI ([3ba4d581](https://github.com/Akryum/histoire/commit/3ba4d581))

### 🩹 Fixes

- **app:** Render zoomed visual diff images with pixelated scaling ([4f19405c](https://github.com/Akryum/histoire/commit/4f19405c))
- **vue-devtools:** Build before running tests ([8b7f8527](https://github.com/Akryum/histoire/commit/8b7f8527))
- **vue-devtools:** Build before running tests" ([e3f78d05](https://github.com/Akryum/histoire/commit/e3f78d05))
- Build workspace before running tests ([a513b705](https://github.com/Akryum/histoire/commit/a513b705))
- Limit test parallelism to avoid load-sensitive flakes ([796b85f9](https://github.com/Akryum/histoire/commit/796b85f9))

### 📖 Documentation

- Add blog section and beta.1 to beta.3 post ([e514bd54](https://github.com/Akryum/histoire/commit/e514bd54))

### 🏡 Chore

- **release:** Wait for Enter before publishing to npm ([6ab56542](https://github.com/Akryum/histoire/commit/6ab56542))
- Fix lint errors in docs and blog capture scripts ([02ef2208](https://github.com/Akryum/histoire/commit/02ef2208))

### ✅ Tests

- **vue:** Widen waitFor timeout in marketplace install field kinds test ([65e18e69](https://github.com/Akryum/histoire/commit/65e18e69))
- **marketplace:** Relax registry deadline in catalog service tests under load ([1f3afe26](https://github.com/Akryum/histoire/commit/1f3afe26))
- Raise default vi.waitFor and test timeouts for load-sensitive suites ([488b35e3](https://github.com/Akryum/histoire/commit/488b35e3))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v1.0.0-beta.3

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.2...v1.0.0-beta.3)

### 🚀 Enhancements

- **marketplace:** Refresh the official catalog independently ([17ed1066](https://github.com/Akryum/histoire/commit/17ed1066))
- **dev:** Honor configured server.port and server.host ([#856](https://github.com/Akryum/histoire/pull/856))
- **canvas:** Remount a frame's story to replay mount animations ([#864](https://github.com/Akryum/histoire/pull/864))
- **canvas:** Add story layout width, height and padding ([#862](https://github.com/Akryum/histoire/pull/862))

### 🩹 Fixes

- **ci:** Stabilize workflow test gates ([84590990](https://github.com/Akryum/histoire/commit/84590990))
- **docs:** Use Histoire primary colors in VitePress ([5ad34f8d](https://github.com/Akryum/histoire/commit/5ad34f8d))
- **ci:** Bound Playwright browser installs ([003ad860](https://github.com/Akryum/histoire/commit/003ad860))
- **build:** Bundle Vue template assets ([3dba22a6](https://github.com/Akryum/histoire/commit/3dba22a6))
- **collect:** Provide blob URLs during story collection ([0140f4e1](https://github.com/Akryum/histoire/commit/0140f4e1))
- **vue:** Skip local values in implicit story state ([18c86000](https://github.com/Akryum/histoire/commit/18c86000))
- **vue:** Expose full setupApp callback types ([47678b3b](https://github.com/Akryum/histoire/commit/47678b3b))
- **vue:** Replace RouterLink fallback without warning ([903727fc](https://github.com/Akryum/histoire/commit/903727fc))
- **ci:** Use Azure APT mirror for WebKit ([04211d42](https://github.com/Akryum/histoire/commit/04211d42))
- **ci:** Stabilize browser tests and APT installs ([986f602a](https://github.com/Akryum/histoire/commit/986f602a))
- **browser:** Allow slow Chromium setup ([24137dd4](https://github.com/Akryum/histoire/commit/24137dd4))
- **dev:** Keep the host name in the public origin ([#857](https://github.com/Akryum/histoire/pull/857))
- **test:** Ignore Vitest reachable only through NODE_PATH ([#858](https://github.com/Akryum/histoire/pull/858))
- **dev:** Preserve rapid config saves during restarts ([40c99b52](https://github.com/Akryum/histoire/commit/40c99b52))
- **dev:** Keep the runtime on HTTP when a plugin enables server.https asynchronously ([#861](https://github.com/Akryum/histoire/pull/861))
- **protocol:** Accept additive source configuration ([ef00dd4f](https://github.com/Akryum/histoire/commit/ef00dd4f))
- **canvas:** Align auto-fit grid and matrix cards ([8dbb61cf](https://github.com/Akryum/histoire/commit/8dbb61cf))
- **ui:** Space menu items consistently ([22f67bae](https://github.com/Akryum/histoire/commit/22f67bae))
- **style:** Stop declaring generic Tailwind layer names ([#866](https://github.com/Akryum/histoire/pull/866))
- **vite:** Keep the workspace root in server.fs.allow ([#865](https://github.com/Akryum/histoire/pull/865))
- **ui:** Distinguish the Pick element tool icon ([c41f0701](https://github.com/Akryum/histoire/commit/c41f0701))
- **controls:** Center switch thumb in Firefox ([5e8ed9e6](https://github.com/Akryum/histoire/commit/5e8ed9e6))
- **test:** Pin marketplace update tests to the bundled official catalog ([3c7ba459](https://github.com/Akryum/histoire/commit/3c7ba459))

### 📖 Documentation

- **guide:** Clarify Histoire usage ([1d197409](https://github.com/Akryum/histoire/commit/1d197409))
- **guide:** Move maintainer material out of guides ([b808cd9c](https://github.com/Akryum/histoire/commit/b808cd9c))
- **guide:** Remove obsolete section anchors ([2bc00c83](https://github.com/Akryum/histoire/commit/2bc00c83))

### ✅ Tests

- **ci:** Stabilize browser integration checks ([306f6699](https://github.com/Akryum/histoire/commit/306f6699))
- **embed:** Wait for rendered dynamic source ([e5f926c7](https://github.com/Akryum/histoire/commit/e5f926c7))
- **embed:** Normalize fixture paths on Windows ([#863](https://github.com/Akryum/histoire/pull/863))

### 🤖 CI

- Deduplicate and shard test workflows ([#859](https://github.com/Akryum/histoire/pull/859))
- Balance slow test shards ([#860](https://github.com/Akryum/histoire/pull/860))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Hugo ATTAL ([@hugoattal](http://github.com/hugoattal))

## v1.0.0-beta.2

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-beta.1...v1.0.0-beta.2)

### 🚀 Enhancements

- Support svelte 5 ([2306d248](https://github.com/Akryum/histoire/commit/2306d248))
- Revamp runtime to be based on iframe and vitest ([f405d02f](https://github.com/Akryum/histoire/commit/f405d02f))
- Enhance state synchronization and variant handling in grid stories ([0bc423f2](https://github.com/Akryum/histoire/commit/0bc423f2))
- Centralize STORY_CHANGED_EVENT and enhance preview runtime state management ([52038749](https://github.com/Akryum/histoire/commit/52038749))
- Support .skip/.only/.todo ([30f2b68e](https://github.com/Akryum/histoire/commit/30f2b68e))
- **runtime:** Finalize Vitest lifecycle and controls integration ([1982a2a9](https://github.com/Akryum/histoire/commit/1982a2a9))
- **runtime:** Merge Vitest runtime into main ([92ed1047](https://github.com/Akryum/histoire/commit/92ed1047))
- **mcp:** Expose dev server and Node deployment ([0be17d23](https://github.com/Akryum/histoire/commit/0be17d23))
- **react:** Add React support ([ad51fe3a](https://github.com/Akryum/histoire/commit/ad51fe3a))
- **sdk:** Add embeddable Histoire SDK ([0f96b8b2](https://github.com/Akryum/histoire/commit/0f96b8b2))
- **mcp:** Add MCP server ([43e683f3](https://github.com/Akryum/histoire/commit/43e683f3))
- **app:** Redesign Histoire workbench ([92019437](https://github.com/Akryum/histoire/commit/92019437))
- **sveltekit:** Add SvelteKit 3 support ([77d72dd9](https://github.com/Akryum/histoire/commit/77d72dd9))
- **app:** Add pulsating progress disc ([8384c711](https://github.com/Akryum/histoire/commit/8384c711))
- **canvas:** Retain selected preview replica ([93a9aa87](https://github.com/Akryum/histoire/commit/93a9aa87))
- **canvas:** Persist zoom by arrangement ([18ea1805](https://github.com/Akryum/histoire/commit/18ea1805))
- **canvas:** Stack list variant titles ([b1f5fe5f](https://github.com/Akryum/histoire/commit/b1f5fe5f))
- **workbench:** Extend context menus ([386fcf95](https://github.com/Akryum/histoire/commit/386fcf95))
- **tailwind:** Restore automatic design system stories ([a223009e](https://github.com/Akryum/histoire/commit/a223009e))
- Remember canvas view per story ([18ab1eb1](https://github.com/Akryum/histoire/commit/18ab1eb1))
- **canvas:** Open story files from canvas header ([b41b6585](https://github.com/Akryum/histoire/commit/b41b6585))
- **workbench:** Add hide UI toggle ([f248c4f2](https://github.com/Akryum/histoire/commit/f248c4f2))
- Add single variant canvas with automatic zoom fitting ([e813326b](https://github.com/Akryum/histoire/commit/e813326b))
- **canvas:** Add light and dark checkerboard backgrounds ([60f140ae](https://github.com/Akryum/histoire/commit/60f140ae))
- **app:** Resize single variant canvas with handles ([93cc8bf3](https://github.com/Akryum/histoire/commit/93cc8bf3))
- **app:** Add canvas loading indicator ([a59fba3e](https://github.com/Akryum/histoire/commit/a59fba3e))
- **tests:** Run test cases in isolated workers ([50996d78](https://github.com/Akryum/histoire/commit/50996d78))
- **controls:** Virtualize design tokens, lazy-load JSON editor, harden copy icon ([acebaa9a](https://github.com/Akryum/histoire/commit/acebaa9a))
- **test-session:** Add known-empty detection and setup hooks for variant tests ([06eee9a4](https://github.com/Akryum/histoire/commit/06eee9a4))
- **matrix:** Show availability state and inspector details ([d4bcfa6f](https://github.com/Akryum/histoire/commit/d4bcfa6f))
- **app:** Add UI visibility menu, loading states, and search command execution ([421926a1](https://github.com/Akryum/histoire/commit/421926a1))
- **matrix:** Support numeric and custom axes ([db791790](https://github.com/Akryum/histoire/commit/db791790))
- **embed:** Add scoped embeds and embed dialog ([61f9780d](https://github.com/Akryum/histoire/commit/61f9780d))
- **tests:** Add test eligibility analysis and collection progress ([0bae61e3](https://github.com/Akryum/histoire/commit/0bae61e3))
- **tests:** Cache test collection and enforce collection deadlines ([90ec7052](https://github.com/Akryum/histoire/commit/90ec7052))
- **app:** Add WorkbenchErrorState and neutral running indicators ([f140ebc4](https://github.com/Akryum/histoire/commit/f140ebc4))
- **app:** Restyle home page sections as cards ([d0fb96c1](https://github.com/Akryum/histoire/commit/d0fb96c1))
- **agents:** Add ACP registry catalog and managed agent launch ([1370d3c3](https://github.com/Akryum/histoire/commit/1370d3c3))
- **screenshot:** Add progressive screenshot browser setup ([e5ade671](https://github.com/Akryum/histoire/commit/e5ade671))
- **visual:** Add story visual regression testing ([f49e44ca](https://github.com/Akryum/histoire/commit/f49e44ca))
- **examples:** Redesign story canvases across frameworks ([0b1e6aa7](https://github.com/Akryum/histoire/commit/0b1e6aa7))
- **canvas:** Add auto fit content sizing mode ([19cb042d](https://github.com/Akryum/histoire/commit/19cb042d))
- **comments:** AI thread activity, agent logos and minimizable cards ([7cc88403](https://github.com/Akryum/histoire/commit/7cc88403))
- **comments:** Comment canvas tool, reply reopen and thread polish ([cba8b7f7](https://github.com/Akryum/histoire/commit/cba8b7f7))
- **canvas:** Add C shortcut for comment tool ([7d412e90](https://github.com/Akryum/histoire/commit/7d412e90))
- **comments:** Redesign comment context header ([90b26479](https://github.com/Akryum/histoire/commit/90b26479))
- **canvas:** Disable pan tool in single variant view ([85c26fd2](https://github.com/Akryum/histoire/commit/85c26fd2))
- **measure:** Inspect siblings, element path and related nodes in story frame ([aa8811ea](https://github.com/Akryum/histoire/commit/aa8811ea))
- **measure:** Parent guides, sibling gaps, box model and Shift compare ([c5532bf1](https://github.com/Akryum/histoire/commit/c5532bf1))
- **canvas:** Measure toolbar with breadcrumb and shared tool hint design ([85eaca0b](https://github.com/Akryum/histoire/commit/85eaca0b))
- **ai:** Merge canvas comments into AI threads and overhaul the agent prompt ([bed17bf8](https://github.com/Akryum/histoire/commit/bed17bf8))
- **ai:** Plan mode approvals and agent elicitations in threads ([d7562aae](https://github.com/Akryum/histoire/commit/d7562aae))
- **dev:** Serve the project MSW service worker ([a3ec3a5d](https://github.com/Akryum/histoire/commit/a3ec3a5d))
- **vue:** Collect Vapor mode stories ([a40a3962](https://github.com/Akryum/histoire/commit/a40a3962))
- **nuxt:** Separate build dir and pre-bundle transpiled UI libraries ([90e9fb28](https://github.com/Akryum/histoire/commit/90e9fb28))
- **vue:** Story app lifecycle hooks, dark mode sync and UI library support ([9f5d5d31](https://github.com/Akryum/histoire/commit/9f5d5d31))
- **quasar:** Add @histoire/plugin-quasar ([00406d66](https://github.com/Akryum/histoire/commit/00406d66))
- **plugin-kit:** Add workbench plugin contracts, host and view renderers ([0427b85b](https://github.com/Akryum/histoire/commit/0427b85b))
- **protocol:** Add frame purpose and plugin channel messages ([ac9caa27](https://github.com/Akryum/histoire/commit/ac9caa27))
- **sdk:** Expose frame plugin channels on sessions ([73fc37ce](https://github.com/Akryum/histoire/commit/73fc37ce))
- **node:** Load workbench and frame plugins ([0af29878](https://github.com/Akryum/histoire/commit/0af29878))
- **vue:** Render plugin contributions in native hosts ([8163e6c9](https://github.com/Akryum/histoire/commit/8163e6c9))
- **canvas:** Add plugin overlays, tools, custom views and frame leases ([e69642c2](https://github.com/Akryum/histoire/commit/e69642c2))
- **app:** Add workbench plugin surfaces ([c40fe197](https://github.com/Akryum/histoire/commit/c40fe197))
- **examples:** Add workbench reference plugin ([f5b45374](https://github.com/Akryum/histoire/commit/f5b45374))
- **plugin-nuxt:** Run Nuxt apps in stories without app-side workarounds ([8d592869](https://github.com/Akryum/histoire/commit/8d592869))
- **app:** Style the workbench with Tailwind v4 utilities only ([380dc3f4](https://github.com/Akryum/histoire/commit/380dc3f4))
- Guide users through empty inspector tabs ([efc0e9d1](https://github.com/Akryum/histoire/commit/efc0e9d1))
- Add workbench setup guide links ([ad3ebd11](https://github.com/Akryum/histoire/commit/ad3ebd11))
- Integrate Devframe inspection and Vue DevTools ([6ed1a7a5](https://github.com/Akryum/histoire/commit/6ed1a7a5))
- **plugin-kit:** Add panel action component and shared style installer ([7fdcdb5a](https://github.com/Akryum/histoire/commit/7fdcdb5a))
- **dev:** Serve dev through a public proxy that restarts runtime on config changes ([bdf3f61e](https://github.com/Akryum/histoire/commit/bdf3f61e))
- **app:** Add Plugins settings page with plugin metadata and toggles ([cb2f855f](https://github.com/Akryum/histoire/commit/cb2f855f))
- **a11y:** Add official accessibility plugin with shared axe engine ([2ffc2081](https://github.com/Akryum/histoire/commit/2ffc2081))
- **dev:** Redesign startup screen with animated states and restart action ([aa9dfdb2](https://github.com/Akryum/histoire/commit/aa9dfdb2))
- **a11y:** Project-wide accessibility pane ([afd4ea6e](https://github.com/Akryum/histoire/commit/afd4ea6e))
- **cli:** Interactive dev terminal in new @histoire/cli package ([5042234e](https://github.com/Akryum/histoire/commit/5042234e))
- **catalog:** Project story and variant meta ([bd90974e](https://github.com/Akryum/histoire/commit/bd90974e))
- **plugin-designs:** Show embedded design documents ([527cae3b](https://github.com/Akryum/histoire/commit/527cae3b))
- **dev-proxy:** Let the runtime request a process restart ([f5798ef7](https://github.com/Akryum/histoire/commit/f5798ef7))
- **plugin-kit:** Primary command for panes and inspector tabs ([ec474eea](https://github.com/Akryum/histoire/commit/ec474eea))
- **marketplace:** Plugin marketplace in the workbench ([bae8feb0](https://github.com/Akryum/histoire/commit/bae8feb0))
- **plugin-designs:** Overlay and split design comparison on canvas ([94b00a98](https://github.com/Akryum/histoire/commit/94b00a98))
- **canvas:** Raise max zoom to 2000% and snap wheel zoom to 100% ([443a9edc](https://github.com/Akryum/histoire/commit/443a9edc))
- **test:** Support Vitest 5 browser runs ([bf207506](https://github.com/Akryum/histoire/commit/bf207506))

### 🔥 Performance

- **app:** Defer preview admission until canvas movement settles ([8fe401b1](https://github.com/Akryum/histoire/commit/8fe401b1))
- Virtualize offscreen story variants ([8cf729ad](https://github.com/Akryum/histoire/commit/8cf729ad))
- **canvas:** Add startup coordinator and faster story switching ([dbddfde3](https://github.com/Akryum/histoire/commit/dbddfde3))
- **workbench:** Stop re-render cascade on bridge publishes ([c709d79a](https://github.com/Akryum/histoire/commit/c709d79a))
- **sandbox:** Cache Histoire dev modules and slim sandbox boot ([cc17dc89](https://github.com/Akryum/histoire/commit/cc17dc89))
- **dev:** Persist the dependency optimizer cache ([71033efa](https://github.com/Akryum/histoire/commit/71033efa))
- **runtime:** Bundle browser runtimes and shared packages ([f2859868](https://github.com/Akryum/histoire/commit/f2859868))
- **controls:** Skip the controls document for stories without custom controls ([0575d186](https://github.com/Akryum/histoire/commit/0575d186))
- **vue:** Configure single variant stories in their render app ([506df27d](https://github.com/Akryum/histoire/commit/506df27d))
- **dev:** Start serving stories without waiting for collection ([9a07f36a](https://github.com/Akryum/histoire/commit/9a07f36a))
- **app:** Bundle @histoire/app into api, index and sandbox entries ([1f0449ef](https://github.com/Akryum/histoire/commit/1f0449ef))
- **test:** Reuse collected test definitions across edits and reloads ([3f894b48](https://github.com/Akryum/histoire/commit/3f894b48))
- **workbench:** Show the last rendering while canvas cells load ([cfac4c44](https://github.com/Akryum/histoire/commit/cfac4c44))

### 🩹 Fixes

- **nuxt:** Handle wider `InlinePreset` format ([#832](https://github.com/Akryum/histoire/pull/832))
- Dev grid style ([a4b564c8](https://github.com/Akryum/histoire/commit/a4b564c8))
- **app:** Keep the mapped story file reactive ([a768c25d](https://github.com/Akryum/histoire/commit/a768c25d))
- **preview:** Resolve the host window through `frameElement` ([8ab9dc64](https://github.com/Akryum/histoire/commit/8ab9dc64))
- **app:** Resolve the story component before mounting it ([229b8559](https://github.com/Akryum/histoire/commit/229b8559))
- **app:** Match keyboard shortcuts against the event key ([1cf0d8ec](https://github.com/Akryum/histoire/commit/1cf0d8ec))
- **preview:** Resolve `@histoire/app` from the histoire package ([77fb5b13](https://github.com/Akryum/histoire/commit/77fb5b13))
- **svelte:** Load the project's client Svelte runtime ([0dd465d2](https://github.com/Akryum/histoire/commit/0dd465d2))
- **svelte:** Break the state sync echo by value, not by a flag ([e05a3c9d](https://github.com/Akryum/histoire/commit/e05a3c9d))
- **ci:** Repair browser validation ([491dec2f](https://github.com/Akryum/histoire/commit/491dec2f))
- **app:** Preserve standalone canvas selection ([a466b1d3](https://github.com/Akryum/histoire/commit/a466b1d3))
- **vite:** Serve packaged controls fonts ([bae08abb](https://github.com/Akryum/histoire/commit/bae08abb))
- **app:** Align canvas source metadata ([3c261ca4](https://github.com/Akryum/histoire/commit/3c261ca4))
- **app:** Restore plain canvas variant headers ([dd9fd544](https://github.com/Akryum/histoire/commit/dd9fd544))
- **app:** Account for canvas overlays when positioning and zooming ([8ea7abd2](https://github.com/Akryum/histoire/commit/8ea7abd2))
- **app:** Align workbench menu rows ([897116e0](https://github.com/Akryum/histoire/commit/897116e0))
- Move canvas status to header metadata ([3f0b3294](https://github.com/Akryum/histoire/commit/3f0b3294))
- **app:** Align settings navigation rows ([2fb8c276](https://github.com/Akryum/histoire/commit/2fb8c276))
- **canvas:** Pin minimum fit below chrome ([76d9d37e](https://github.com/Akryum/histoire/commit/76d9d37e))
- **app:** Prioritize visible canvas frames ([fa6b2f2e](https://github.com/Akryum/histoire/commit/fa6b2f2e))
- **app:** Restore story when leaving settings ([38e300b9](https://github.com/Akryum/histoire/commit/38e300b9))
- **app:** Show full selected frame outline ([3a768a40](https://github.com/Akryum/histoire/commit/3a768a40))
- **app:** Remove duplicate toolbar tool inset ([4b96ce09](https://github.com/Akryum/histoire/commit/4b96ce09))
- **app:** Fit selected variant on list entry ([fbba72d8](https://github.com/Akryum/histoire/commit/fbba72d8))
- **app:** Unscale canvas preview errors ([852be8fc](https://github.com/Akryum/histoire/commit/852be8fc))
- **canvas:** Fade info overlay over previews ([130f6951](https://github.com/Akryum/histoire/commit/130f6951))
- **config:** Lower default canvas frame budget ([ffb5fd70](https://github.com/Akryum/histoire/commit/ffb5fd70))
- **canvas:** Fade header over variant labels ([77dbb43b](https://github.com/Akryum/histoire/commit/77dbb43b))
- **canvas:** Select variants from iframe clicks ([646240d4](https://github.com/Akryum/histoire/commit/646240d4))
- **controls:** Align reset button with mockup ([5de802f3](https://github.com/Akryum/histoire/commit/5de802f3))
- **search:** Restore search pane layout ([65789f97](https://github.com/Akryum/histoire/commit/65789f97))
- **inspector:** Polish prop reset controls ([8ae253cc](https://github.com/Akryum/histoire/commit/8ae253cc))
- **search:** Rank results by relevance and surface documents ([c149ef1f](https://github.com/Akryum/histoire/commit/c149ef1f))
- **inspector:** Align control content and preserve row padding ([15cae867](https://github.com/Akryum/histoire/commit/15cae867))
- **canvas:** Retain variant documents across selection ([f37080e0](https://github.com/Akryum/histoire/commit/f37080e0))
- **inspector:** Show loading skeleton until controls settle ([cf1b2ada](https://github.com/Akryum/histoire/commit/cf1b2ada))
- **controls:** Render detected props after custom controls ([4b4b52d0](https://github.com/Akryum/histoire/commit/4b4b52d0))
- Match canvas toolbar dimensions ([61c95021](https://github.com/Akryum/histoire/commit/61c95021))
- **frame-actions:** Send canonical editor target ([d2467aad](https://github.com/Akryum/histoire/commit/d2467aad))
- **tests:** Make watch mode row clickable ([3a46c27d](https://github.com/Akryum/histoire/commit/3a46c27d))
- **canvas:** Restore persistent List selection fitting ([41565eca](https://github.com/Akryum/histoire/commit/41565eca))
- Scroll revealed variants into story tree ([75a81293](https://github.com/Akryum/histoire/commit/75a81293))
- **canvas:** Theme loading frame background ([3612d8cf](https://github.com/Akryum/histoire/commit/3612d8cf))
- **canvas:** Align sync zoom switch to row edge ([cc696270](https://github.com/Akryum/histoire/commit/cc696270))
- **app:** Remove preview wording from user-facing copy ([6bbc1a85](https://github.com/Akryum/histoire/commit/6bbc1a85))
- Hide editor actions for non-project stories ([3d7abdc6](https://github.com/Akryum/histoire/commit/3d7abdc6))
- **controls:** Theme dropdown arrows ([8098647c](https://github.com/Akryum/histoire/commit/8098647c))
- **canvas:** Allow bounded panning in single variant mode ([783669d3](https://github.com/Akryum/histoire/commit/783669d3))
- Restore Tailwind story icon ([c0c41ffc](https://github.com/Akryum/histoire/commit/c0c41ffc))
- **app:** Unify panel header CTA size with WorkbenchPanelAction ([93782e9a](https://github.com/Akryum/histoire/commit/93782e9a))
- **app:** Stop selection loop, restore pane toggle, search props and canvas fit ([327785dd](https://github.com/Akryum/histoire/commit/327785dd))
- **node:** Harden dependency resolution and test worker cleanup ([4d5dc630](https://github.com/Akryum/histoire/commit/4d5dc630))
- **embed:** Preserve local runtime readiness ordering ([63495946](https://github.com/Akryum/histoire/commit/63495946))
- **docs:** Build workspace dependencies before static demo ([d218da5a](https://github.com/Akryum/histoire/commit/d218da5a))
- Remove redundant inspector event popovers ([dddbdec6](https://github.com/Akryum/histoire/commit/dddbdec6))
- **controls:** Prevent checkbox toggle layout shift ([e508cdea](https://github.com/Akryum/histoire/commit/e508cdea))
- **docs:** Apply story design to remaining demo fixtures ([46e02ed1](https://github.com/Akryum/histoire/commit/46e02ed1))
- Restore spacing between inspector event cards ([49cc4cb8](https://github.com/Akryum/histoire/commit/49cc4cb8))
- Persist source pane expansion ([e4b88ccb](https://github.com/Akryum/histoire/commit/e4b88ccb))
- **docs:** Add missing React framework logo ([5de11ac9](https://github.com/Akryum/histoire/commit/5de11ac9))
- Align single variant resizers with rounded frame border ([5854a466](https://github.com/Akryum/histoire/commit/5854a466))
- Follow new events near top of inspector ([49872216](https://github.com/Akryum/histoire/commit/49872216))
- **ui:** Restore hidden workbench UI with Escape ([d92a03d7](https://github.com/Akryum/histoire/commit/d92a03d7))
- **inspector:** Keep source drawer surface background on docs tab ([5aa9f9fb](https://github.com/Akryum/histoire/commit/5aa9f9fb))
- **dev:** Debounce package watch rebuilds and skip restarts for browser outputs ([1755f8d8](https://github.com/Akryum/histoire/commit/1755f8d8))
- **canvas:** Select variant on label click in pan mode ([a8086ada](https://github.com/Akryum/histoire/commit/a8086ada))
- **shortcuts:** Show named keys as words in shortcut hints ([02bb745a](https://github.com/Akryum/histoire/commit/02bb745a))
- **canvas:** Align measure breadcrumb with toolbar actions ([07e938c4](https://github.com/Akryum/histoire/commit/07e938c4))
- **build:** Route static imports through Rolldown dynamic facades ([53659271](https://github.com/Akryum/histoire/commit/53659271))
- **screenshot:** Retry transient neutral probe capture failure ([196548be](https://github.com/Akryum/histoire/commit/196548be))
- **dev:** Resolve vendored floating-vue stylesheet to its file ([862e8273](https://github.com/Akryum/histoire/commit/862e8273))
- **canvas:** Route inspector docs story links through the workbench ([631e2ef5](https://github.com/Akryum/histoire/commit/631e2ef5))
- **dom:** Restore Node web storage globals around jsdom ([c2ef88df](https://github.com/Akryum/histoire/commit/c2ef88df))
- **collect:** Report async worker failures with their story file ([c86c700d](https://github.com/Akryum/histoire/commit/c86c700d))
- **test:** Don't deadlock on imports inside async vi.mock factories ([485f4966](https://github.com/Akryum/histoire/commit/485f4966))
- **vue:** Keep objects referenced by story bindings when syncing state ([f69db763](https://github.com/Akryum/histoire/commit/f69db763))
- **vue:** Apply story-level auto-props-disabled when rendering variants ([15481539](https://github.com/Akryum/histoire/commit/15481539))
- **markdown:** Match watcher ignore globs against root-relative paths ([3b3fd7b8](https://github.com/Akryum/histoire/commit/3b3fd7b8))
- **config:** Keep plugin objects and vite options out of browser config ([a4f88806](https://github.com/Akryum/histoire/commit/a4f88806))
- **workbench:** Recover frames and the workbench from dropped connections ([154c75b6](https://github.com/Akryum/histoire/commit/154c75b6))
- **vendors:** Fail the build when vendor type installation fails ([f0d92ab6](https://github.com/Akryum/histoire/commit/f0d92ab6))
- **app:** Never mount inspector under a disposed session ([28cbb250](https://github.com/Akryum/histoire/commit/28cbb250))
- **vue:** Stop recursing forever when syncing cyclic story state ([ba4dc78e](https://github.com/Akryum/histoire/commit/ba4dc78e))
- Keep active inspector tabs visible ([0a178fe7](https://github.com/Akryum/histoire/commit/0a178fe7))
- Align inspector tests icon ([b7711192](https://github.com/Akryum/histoire/commit/b7711192))
- Delay loading states to avoid flashes ([b22180f6](https://github.com/Akryum/histoire/commit/b22180f6))
- **app:** Show resizer outlines only on keyboard focus ([852fc254](https://github.com/Akryum/histoire/commit/852fc254))
- **a11y:** Keep tsc output when vite rebuilds in watch mode ([2f786a04](https://github.com/Akryum/histoire/commit/2f786a04))
- **dev:** Harden dev proxy recovery, transport and host checks ([405ac1ed](https://github.com/Akryum/histoire/commit/405ac1ed))
- Hide expanded story highlight when variant selected ([83fc20ec](https://github.com/Akryum/histoire/commit/83fc20ec))
- Highlight expanded story without selected variant ([b07302aa](https://github.com/Akryum/histoire/commit/b07302aa))
- Toggle current story without changing selected variant ([e71eecb4](https://github.com/Akryum/histoire/commit/e71eecb4))
- Keep inspector action last in canvas toolbar ([615e289c](https://github.com/Akryum/histoire/commit/615e289c))
- Check screenshot setup on open ([bfae3c4d](https://github.com/Akryum/histoire/commit/bfae3c4d))
- **tests:** Fit default test workers in available memory ([7b04373a](https://github.com/Akryum/histoire/commit/7b04373a))
- **tests:** Free documents of finished spec files ([3bd0c9ae](https://github.com/Akryum/histoire/commit/3bd0c9ae))
- **a11y:** Keep hidden row labels inside the project pane list ([250999a2](https://github.com/Akryum/histoire/commit/250999a2))
- **app:** Use on-accent text color for home run tests button ([d83e6989](https://github.com/Akryum/histoire/commit/d83e6989))
- **dev:** Paint startup background on app shell before first paint ([fb88f704](https://github.com/Akryum/histoire/commit/fb88f704))
- **app:** Highlight open rail pane on Home route ([0b4cf7ca](https://github.com/Akryum/histoire/commit/0b4cf7ca))
- Make the Source pane row clickable ([ca1525c3](https://github.com/Akryum/histoire/commit/ca1525c3))
- **release:** Unblock beta.2 preparation ([d1e25650](https://github.com/Akryum/histoire/commit/d1e25650))
- **test:** Prebundle browser dependencies and reuse discovery mounts ([1593f58a](https://github.com/Akryum/histoire/commit/1593f58a))
- **release:** Stabilize beta.2 test gates ([6bb02bd9](https://github.com/Akryum/histoire/commit/6bb02bd9))
- **test:** Isolate Vitest browser run ports ([6e8a0369](https://github.com/Akryum/histoire/commit/6e8a0369))

### 💅 Refactors

- **vue:** Simplify preview rendering flow ([ba6f3177](https://github.com/Akryum/histoire/commit/ba6f3177))
- Code quality and bug fixes ([38b376ca](https://github.com/Akryum/histoire/commit/38b376ca))
- **icons:** Unify Histoire icon rendering ([74e46669](https://github.com/Akryum/histoire/commit/74e46669))
- **app:** Use WorkbenchEmptyState for empty areas ([e17aa395](https://github.com/Akryum/histoire/commit/e17aa395))
- **app:** Remove legacy workbench UI and preview stores ([9e44ff4f](https://github.com/Akryum/histoire/commit/9e44ff4f))
- **markdown:** Split markdown pipeline into transactional modules ([f89dce84](https://github.com/Akryum/histoire/commit/f89dce84))
- **ui:** Move PulsatingDisc to controls as HstPulsatingDisc ([d71aa264](https://github.com/Akryum/histoire/commit/d71aa264))
- **style:** Share main styles with story documents ([b7445d58](https://github.com/Akryum/histoire/commit/b7445d58))
- ⚠️  Remove legacy grid sandbox and pre-release compatibility shims ([d6c8238c](https://github.com/Akryum/histoire/commit/d6c8238c))
- **marketplace:** Deduplicate logic and trim repeated work ([37d253ef](https://github.com/Akryum/histoire/commit/37d253ef))

### 📖 Documentation

- Add Flatpak Chrome crash troubleshooting ([3d3b39b3](https://github.com/Akryum/histoire/commit/3d3b39b3))
- **plans:** Add devframe inspection plans ([46328bc7](https://github.com/Akryum/histoire/commit/46328bc7))
- Add performance and legacy cleanup plans ([a4b893de](https://github.com/Akryum/histoire/commit/a4b893de))
- Refresh guides and ship verified static demo ([a639b1f0](https://github.com/Akryum/histoire/commit/a639b1f0))
- Add react test suite badge to readme ([2387a19b](https://github.com/Akryum/histoire/commit/2387a19b))
- **plugins:** Add workbench plugin guide and API reference ([9ee24e5d](https://github.com/Akryum/histoire/commit/9ee24e5d))
- **plans:** Add workbench plugin plan pack and conformance record ([629b1278](https://github.com/Akryum/histoire/commit/629b1278))
- **plans:** Add Tailwind-only plan pack ([d3423251](https://github.com/Akryum/histoire/commit/d3423251))
- **plans:** Record Tailwind-only migration status and evidence ([0bb95e77](https://github.com/Akryum/histoire/commit/0bb95e77))
- Document Devframe live inspection ([963ec88c](https://github.com/Akryum/histoire/commit/963ec88c))
- Plugin marketplace guide and manifest reference ([979d7642](https://github.com/Akryum/histoire/commit/979d7642))
- **plans:** Plugin marketplace slice plans and receipts ([3fd6dfb0](https://github.com/Akryum/histoire/commit/3fd6dfb0))
- **plans:** Marketplace cleanup slices and receipts ([b37c3540](https://github.com/Akryum/histoire/commit/b37c3540))

### 📦 Build

- **deps:** Add browser setup, visual diff and agent archive dependencies ([ec5ed622](https://github.com/Akryum/histoire/commit/ec5ed622))

### 🏡 Chore

- Update pnpm ([b5936c09](https://github.com/Akryum/histoire/commit/b5936c09))
- Fix lint error in the histoire vitest config ([653a1328](https://github.com/Akryum/histoire/commit/653a1328))
- **dev:** Restart examples automatically on package rebuilds ([8955734d](https://github.com/Akryum/histoire/commit/8955734d))
- **lint:** Ignore generated visual baselines ([72df873a](https://github.com/Akryum/histoire/commit/72df873a))
- Ignore generated docs and test artifacts ([b5b9ac5b](https://github.com/Akryum/histoire/commit/b5b9ac5b))
- **tooling:** Upgrade to TypeScript 7 and Vite 8 ([d02572de](https://github.com/Akryum/histoire/commit/d02572de))
- Exclude example workspaces from root build and watch ([c98a55fb](https://github.com/Akryum/histoire/commit/c98a55fb))
- **examples:** Show more cats in Meow story ([acfebdf9](https://github.com/Akryum/histoire/commit/acfebdf9))
- Update lockfile ([9e8e1b0b](https://github.com/Akryum/histoire/commit/9e8e1b0b))
- **marketplace:** Regenerate official catalog for designs comparison ([6bc7a93b](https://github.com/Akryum/histoire/commit/6bc7a93b))

### ✅ Tests

- **e2e:** Update the cypress suites for the iframe runtime ([553edc46](https://github.com/Akryum/histoire/commit/553edc46))
- **embed:** Align workbench browser coverage ([136f21df](https://github.com/Akryum/histoire/commit/136f21df))
- **visual:** Add vue3 example visual baselines ([4a198e3f](https://github.com/Akryum/histoire/commit/4a198e3f))
- Update stale tests for current workbench UI ([9f73c10a](https://github.com/Akryum/histoire/commit/9f73c10a))
- Stabilize slow CI runs for lazy JSON editor and vanilla embed ([961c71ca](https://github.com/Akryum/histoire/commit/961c71ca))
- **mcp:** Fix integration suite on CI runners ([6ae7a9a9](https://github.com/Akryum/histoire/commit/6ae7a9a9))
- **mcp:** Make deployment and collection progress tests hermetic ([cebd9da6](https://github.com/Akryum/histoire/commit/cebd9da6))
- **markdown:** Avoid partial writes in watcher recovery ([5b7ee33e](https://github.com/Akryum/histoire/commit/5b7ee33e))
- Update specs for redesigned examples and canvas tool changes ([44209885](https://github.com/Akryum/histoire/commit/44209885))
- **comments:** Build near-limit fixtures with binary search ([c37207e6](https://github.com/Akryum/histoire/commit/c37207e6))
- **embed:** Settle content sizing frames and match only embed outputs ([da9d433f](https://github.com/Akryum/histoire/commit/da9d433f))
- **dev:** Restart launcher through Node-loaded package output ([d2812593](https://github.com/Akryum/histoire/commit/d2812593))
- **embed:** Wait for dev book reloads to settle before probing ([03247418](https://github.com/Akryum/histoire/commit/03247418))
- **embed:** Scope content-sizing queries to runtime content ([a26e3cc4](https://github.com/Akryum/histoire/commit/a26e3cc4))

### 🎨 Styles

- **app:** Add blank line after imports and floating styles ([a1edfd6c](https://github.com/Akryum/histoire/commit/a1edfd6c))
- Apply lint formatting ([5d7b6f6f](https://github.com/Akryum/histoire/commit/5d7b6f6f))

### 🤖 CI

- **docs:** Validate production docs and static demo ([7771ff64](https://github.com/Akryum/histoire/commit/7771ff64))
- Pin Playwright jobs to ubuntu-24.04 ([90c76791](https://github.com/Akryum/histoire/commit/90c76791))
- Publish nightly packages with pnpm ([6ab062a0](https://github.com/Akryum/histoire/commit/6ab062a0))

#### ⚠️ Breaking Changes

- ⚠️  Remove legacy grid sandbox and pre-release compatibility shims ([d6c8238c](https://github.com/Akryum/histoire/commit/d6c8238c))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Daniel Roe ([@danielroe](http://github.com/danielroe))

## v1.0.0-beta.1

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-alpha.5...v1.0.0-beta.1)

### 🚀 Enhancements

- Improved nuxt 4 support ([1cea9ed](https://github.com/Akryum/histoire/commit/1cea9ed))

### 🩹 Fixes

- Fix story collection on Vue>=3.5.26 ([#824](https://github.com/Akryum/histoire/pull/824))

### 🏡 Chore

- Upgrade vitest from 0.34 to 4.0 ([#823](https://github.com/Akryum/histoire/pull/823))

### ❤️ Contributors

- Hugo Attal ([@hugoattal](https://github.com/hugoattal))
- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Florent Catiau-Tristant <florent.ct@orange.fr>

## v1.0.0-alpha.5

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-alpha.4...v1.0.0-alpha.5)

### 🩹 Fixes

- #816 storyMatch traversing directories correctly ([#818](https://github.com/Akryum/histoire/pull/818), [#816](https://github.com/Akryum/histoire/issues/816))
- Vite deps optimizer not working ([bb826e1](https://github.com/Akryum/histoire/commit/bb826e1))
- Component case variance ([#789](https://github.com/Akryum/histoire/pull/789))
- Improve watcher logic, watch for relative paths based on storyMatch ([a39796e](https://github.com/Akryum/histoire/commit/a39796e))
- Tailwind design system story styling ([29164b6](https://github.com/Akryum/histoire/commit/29164b6))

### 📖 Documentation

- Add story of HstCopyIcon ([#717](https://github.com/Akryum/histoire/pull/717))
- Fix HstCopyIcon story ([137a67c](https://github.com/Akryum/histoire/commit/137a67c))
- Update node version ([ad49959](https://github.com/Akryum/histoire/commit/ad49959))
- Button border in stories ([fe025ce](https://github.com/Akryum/histoire/commit/fe025ce))

### ✅ Tests

- **lint:** Fix ([fc7d23e](https://github.com/Akryum/histoire/commit/fc7d23e))
- **lint:** Fix ([04198ed](https://github.com/Akryum/histoire/commit/04198ed))

### 🤖 CI

- Run tests on all branches ([f257c74](https://github.com/Akryum/histoire/commit/f257c74))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Reslear ([@reslear](http://github.com/reslear))
- Eugen Istoc <eugenistoc@gmail.com>
- Waldemar Enns ([@waldemarennsaed](http://github.com/waldemarennsaed))

## v1.0.0-alpha.4

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-alpha.3...v1.0.0-alpha.4)

### 🚀 Enhancements

- Add CommonJS support ([#806](https://github.com/Akryum/histoire/pull/806))
- Add plugin API hook vitePlugins ([#807](https://github.com/Akryum/histoire/pull/807))
- Add style isolation ([#813](https://github.com/Akryum/histoire/pull/813))

### ❤️ Contributors

- Hugo ATTAL ([@hugoattal](http://github.com/hugoattal))

## v1.0.0-alpha.3

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-alpha.2...v1.0.0-alpha.3)

### 🚀 Enhancements

- Add Vite 7 support ([#800](https://github.com/Akryum/histoire/pull/800))
- Add host config to histoire dev ([#743](https://github.com/Akryum/histoire/pull/743))

### 🩹 Fixes

- Issue 407, add IntersectionObserver mock to Dom ([#730](https://github.com/Akryum/histoire/pull/730))
- Don't import withDefaults anymore ([e83af06](https://github.com/Akryum/histoire/commit/e83af06))

### 📖 Documentation

- **story.md:** Fix typo ([#705](https://github.com/Akryum/histoire/pull/705))

### 🌊 Types

- **controls:** Allow null for modelValue ([#766](https://github.com/Akryum/histoire/pull/766))

### 🏡 Chore

- Update changelog ([158e013](https://github.com/Akryum/histoire/commit/158e013))
- Use pnpm catalog ([#804](https://github.com/Akryum/histoire/pull/804))

### ✅ Tests

- **lint:** Fix ([cfd8da0](https://github.com/Akryum/histoire/commit/cfd8da0))

### ❤️ Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Andre ([@andre-brdoch](http://github.com/andre-brdoch))
- Croatialu ([@croatialu](http://github.com/croatialu))
- Kevin Detter ([@oikalyptus](http://github.com/oikalyptus))
- Moussa Clarke <moussa@moussaclarke.dev>
- Rim (Y Nguyen) ([@imrim12](http://github.com/imrim12))
- Hugo ATTAL ([@hugoattal](http://github.com/hugoattal))

## v1.0.0-alpha.2

[compare changes](https://github.com/Akryum/histoire/compare/v1.0.0-alpha.1...v1.0.0-alpha.2)

### 🩹 Fixes

- **nuxt:** Do not auto-import idle callback polyfills ([#777](https://github.com/Akryum/histoire/pull/777))
- update to shiki v1 [#683](https://github.com/histoire-dev/histoire/pull/683)
- Add more packages to onlyBuiltsDependencies ([f96b0ef](https://github.com/Akryum/histoire/commit/f96b0ef))

### 🏡 Chore

- Update node and pnpm ([cf54a24](https://github.com/Akryum/histoire/commit/cf54a24))
- Refresh lockfile ([184b555](https://github.com/Akryum/histoire/commit/184b555))
- Update to pnpm 10 ([ffcdea5](https://github.com/Akryum/histoire/commit/ffcdea5))
- Refresh deps ([c8e6108](https://github.com/Akryum/histoire/commit/c8e6108))
- Hoist postcss packages ([cfb06fd](https://github.com/Akryum/histoire/commit/cfb06fd))

### ✅ Tests

  - **ci:** Remove nuxt and svelte from the CI test ([#781](https://github.com/Akryum/histoire/pull/781))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Hugo ATTAL ([@hugoattal](http://github.com/hugoattal))
- Daniel Roe ([@danielroe](http://github.com/danielroe))
- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v1.0.0-alpha.1

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.17...v1.0.0-alpha.1)

### 🚀 Enhancements

- Support Vite 6 and update deps ([#770](https://github.com/Akryum/histoire/pull/770))

### 🩹 Fixes

- Make ResponsivePreset.height Type Nullable ([#722](https://github.com/Akryum/histoire/pull/722))
- Handle ESM Tailwindconfigs ([#667](https://github.com/Akryum/histoire/pull/667), [#723](https://github.com/Akryum/histoire/pull/723))
- Disable optimizer in vite-node for vite 6 compat ([#756](https://github.com/Akryum/histoire/pull/756))

### 📖 Documentation

- **lost-pixel:** Typo in the label ([#726](https://github.com/Akryum/histoire/pull/726))
- Note about continuous releases ([4fd41ab](https://github.com/Akryum/histoire/commit/4fd41ab))
- Switch to nightly.akryum.dev ([76bd44e](https://github.com/Akryum/histoire/commit/76bd44e))

### 🏡 Chore

- Generate declaration maps ([d139b28](https://github.com/Akryum/histoire/commit/d139b28))
- Update node and pnpm ([1485149](https://github.com/Akryum/histoire/commit/1485149))

### 🤖 CI

- Continuous builds ([0c4a6ea](https://github.com/Akryum/histoire/commit/0c4a6ea))
- Fix pnpm version ([5ca2939](https://github.com/Akryum/histoire/commit/5ca2939))

### ❤️ Contributors

- Hugo ATTAL ([@hugoattal](http://github.com/hugoattal))
- 翠 / Green <green@sapphi.red>
- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Joachim Schwarm <joachim@schwarm.co>
- Maarten Knijnenberg <m.knijnenberg@gmail.com>

## v0.17.17

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.16...v0.17.17)


### 🚀 Enhancements

  - Remove counter animation ([a6a9b81d](https://github.com/Akryum/histoire/commit/a6a9b81d))

### 🩹 Fixes

  - **vue:** Codegen setup directives ([92f91cc7](https://github.com/Akryum/histoire/commit/92f91cc7))

### 💅 Refactors

  - Typescript 5 + eslint 9 + antfu eslint ([1e679fda](https://github.com/Akryum/histoire/commit/1e679fda))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.16

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.15...v0.17.16)


### 🩹 Fixes

  - StoryResponsivePreview full height ([#708](https://github.com/Akryum/histoire/pull/708))

### ❤️  Contributors

- Mobyrr ([@Mobyrr](http://github.com/Mobyrr))

## v0.17.15

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.14...v0.17.15)


### 🩹 Fixes

  - StoryResponsivePreview vertical resize ([#704](https://github.com/Akryum/histoire/pull/704))

### ❤️  Contributors

- Mobyrr ([@Mobyrr](http://github.com/Mobyrr))

## v0.17.14

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.13...v0.17.14)


### 🩹 Fixes

  - Force release all packages ([fec0afd3](https://github.com/Akryum/histoire/commit/fec0afd3))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.13

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.12...v0.17.13)


### 🚀 Enhancements

  - **percy:** Support builder for options and adding types ([#690](https://github.com/Akryum/histoire/pull/690))

### 🩹 Fixes

  - **vue:** Codegen: check before using `in` on nullable object ([#688](https://github.com/Akryum/histoire/pull/688))
  - Revert "fix: Fix sandbox URL in getSandboxUrl function" ([#698](https://github.com/Akryum/histoire/pull/698))
  - Consider platform specific CRLF when generating d.ts files ([#648](https://github.com/Akryum/histoire/pull/648))

### ❤️  Contributors

- Peter Budai <peterbudai@hotmail.com>
- Mobyrr ([@Mobyrr](http://github.com/Mobyrr))
- Carlos Rodrigues <david-181@hotmail.com>
- Julian Meinking ([@DrJume](http://github.com/DrJume))

## v0.17.12

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.11...v0.17.12)


### 🩹 Fixes

  - Add a story root wrapper for Suspense ([#677](https://github.com/Akryum/histoire/pull/677), [#678](https://github.com/Akryum/histoire/pull/678))

### ❤️  Contributors

- Hugo ATTAL

## v0.17.11

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.10...v0.17.11)


### 🩹 Fixes

  - **vue3:** Wrap story with Suspense, fix #668 ([#668](https://github.com/Akryum/histoire/issues/668))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.10

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.9...v0.17.10)


### 🚀 Enhancements

  - Add auto state controls ([#191](https://github.com/Akryum/histoire/pull/191), [#673](https://github.com/Akryum/histoire/pull/673))

### 🩹 Fixes

  - Silent throw for state sync ([#674](https://github.com/Akryum/histoire/pull/674))
  - **nuxt:** Import preset access in nuxt ([#672](https://github.com/Akryum/histoire/pull/672))

### ❤️  Contributors

- Hugo ATTAL 
- Hollis Wu

## v0.17.9

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.8...v0.17.9)


### 🩹 Fixes

  - Missing vite 5 in peer deps, fix #662 ([#662](https://github.com/Akryum/histoire/issues/662))
  - Issue 426, add mock ResizeObserver to dom ([#664](https://github.com/Akryum/histoire/pull/664))

### 🏡 Chore

  - Update vite ([d74416f0](https://github.com/Akryum/histoire/commit/d74416f0))

### ❤️  Contributors

- Filip Joelsson <filip.gberg@gmail.com>
- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.8

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.7...v0.17.8)


### 🚀 Enhancements

  - Support Vite 5.0 ([#647](https://github.com/Akryum/histoire/pull/647))

### 🩹 Fixes

  - Fix sandbox URL in getSandboxUrl function ([#652](https://github.com/Akryum/histoire/pull/652))
  - Fixes #657 ([#658](https://github.com/Akryum/histoire/pull/658), [#657](https://github.com/Akryum/histoire/issues/657))

### ❤️  Contributors

- Filip Joelsson <filip.gberg@gmail.com>
- Peter Budai <peterbudai@hotmail.com>

## v0.17.7

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.6...v0.17.7)


### 🩹 Fixes

  - Nuxt vue vite plugin registration fail ([#590](https://github.com/Akryum/histoire/pull/590), [#643](https://github.com/Akryum/histoire/pull/643))

### ❤️  Contributors

- Gerard Wilkinson <gerard.wilkinson@me.com>

## v0.17.6

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.5...v0.17.6)


### 🩹 Fixes

  - Fix findUp for Windows ([#640](https://github.com/Akryum/histoire/pull/640))
  - Update pathe dependencies everywhere ([#641](https://github.com/Akryum/histoire/pull/641))

### 🏡 Chore

  - Update deps ([08c082c](https://github.com/Akryum/histoire/commit/08c082c))

### 🤖 CI

  - Update node and pnpm ([c3d891d](https://github.com/Akryum/histoire/commit/c3d891d))
  - Fix type errors ([#642](https://github.com/Akryum/histoire/pull/642))

### ❤️  Contributors

- Peter Budai <peterbudai@hotmail.com>
- Mobyrr 
- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.5

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.4...v0.17.5)


### 🩹 Fixes

  - **nuxt:** Support multiple app presets ([#627](https://github.com/Akryum/histoire/pull/627))
  - **nuxt:** Disable typescript `typeCheck` ([#632](https://github.com/Akryum/histoire/pull/632), [#633](https://github.com/Akryum/histoire/pull/633))
  - **dev:** Remove dependency on resolve order for linking in markdown … ([#599](https://github.com/Akryum/histoire/pull/599))
  - **hmr:** Make HMR work with Nuxt ([#631](https://github.com/Akryum/histoire/pull/631))
  - Fix Vue warning 'Non-function value encountered' ([#615](https://github.com/Akryum/histoire/pull/615))

### 📖 Documentation

  - **github:** Add a link to `Nuxt Stackblitz` to bug report template ([#471](https://github.com/Akryum/histoire/pull/471), [#619](https://github.com/Akryum/histoire/pull/619))
  - Add visual regression testing section to the examples ([#621](https://github.com/Akryum/histoire/pull/621))

### 🌊 Types

  - Fix keyboardShortcut param ([#628](https://github.com/Akryum/histoire/pull/628))
  - Add type inference for `Story` and `Variant` slots items ([#622](https://github.com/Akryum/histoire/pull/622), [#623](https://github.com/Akryum/histoire/pull/623))

### 🏡 Chore

  - Vite server comments ([e0c6057](https://github.com/Akryum/histoire/commit/e0c6057))

### ❤️  Contributors

- Peter Budai <peterbudai@hotmail.com>
- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Kane G 
- Dima Ivashchuk ([@d-ivashchuk](http://github.com/d-ivashchuk))
- Mehdi Lahlou ([@medfreeman](http://github.com/medfreeman))
- Daniel Roe ([@danielroe](http://github.com/danielroe))

## v0.17.4

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.3...v0.17.4)


### 🚀 Enhancements

  - **config:** Enable specifying path for histoire config file ([#612](https://github.com/Akryum/histoire/pull/612))
  - Story stat counter ([#613](https://github.com/Akryum/histoire/pull/613))

### 🩹 Fixes

  - HstColorSelect wrong name, fix #595 ([#595](https://github.com/Akryum/histoire/issues/595))
  - **nuxt:** Disable nuxt app manifest ([#602](https://github.com/Akryum/histoire/pull/602))
  - **nuxt:** Update nuxt version and disable devtools ([#611](https://github.com/Akryum/histoire/pull/611))
  - Force display none for HstRadio ([#537](https://github.com/Akryum/histoire/pull/537), [#607](https://github.com/Akryum/histoire/pull/607))

### 📖 Documentation

  - Fixed file extension in docs ([#618](https://github.com/Akryum/histoire/pull/618))

### 🏡 Chore

  - **nuxt:** Temporarily move to `@ts-ignore` ([#609](https://github.com/Akryum/histoire/pull/609))

### ✅ Tests

  - Update cypress ([f8e6326](https://github.com/Akryum/histoire/commit/f8e6326))
  - Fix wrapper test ([967a6fb](https://github.com/Akryum/histoire/commit/967a6fb))
  - Fix state test ([ea3006a](https://github.com/Akryum/histoire/commit/ea3006a))

### 🤖 CI

  - Disable cypress video recording ([c060854](https://github.com/Akryum/histoire/commit/c060854))
  - Don't try to upload videos artifacts ([b3831db](https://github.com/Akryum/histoire/commit/b3831db))
  - Test sequentially for vite ecosystem ci ([dabdc35](https://github.com/Akryum/histoire/commit/dabdc35))

### ❤️  Contributors

- Ilya Artamonov <ilya.sosidka@gmail.com>
- Soryn <soryngitlan@gmail.com>
- Peter Budai <peterbudai@hotmail.com>
- Daniel Roe <daniel@roe.dev>
- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.3

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.2...v0.17.3)


### 🩹 Fixes

  - **nuxt:** Don't externalize .nuxt folder ([3ba02bf](https://github.com/Akryum/histoire/commit/3ba02bf))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.17.2

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.1...v0.17.2)


### 🩹 Fixes

  - Update `vite-node` version to fix `__vite_ssr_import_meta__ ` error ([#588](https://github.com/Akryum/histoire/pull/588))
  - **nuxt:** UseNuxtApp error ([d8bb144](https://github.com/Akryum/histoire/commit/d8bb144))

### ✅ Tests

  - Fix ([483efb7](https://github.com/Akryum/histoire/commit/483efb7))

### 🤖 CI

  - Fix ([67ec022](https://github.com/Akryum/histoire/commit/67ec022))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- SerKo

## v0.17.1

[compare changes](https://github.com/Akryum/histoire/compare/v0.17.0...v0.17.1)


### 🩹 Fixes

  - **vue:** Reverse wrapper order to that wrapper added first is outside and added last is inside ([70415b4](https://github.com/Akryum/histoire/commit/70415b4))

### 🏡 Chore

  - Example Color Selector being in Svelte 3 not Svelte 4 (fix: #583) ([#584](https://github.com/Akryum/histoire/pull/584), [#583](https://github.com/Akryum/histoire/issues/583))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Michael Thomas

## v0.17.0

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.5...v0.17.0)


### 🚀 Enhancements

  - **vue:** AddWrapper ([9f29c19](https://github.com/Akryum/histoire/commit/9f29c19))
  - **svelte:** Support setupSvelte4 for app setup ([182f7c9](https://github.com/Akryum/histoire/commit/182f7c9))

### ✅ Tests

  - Add wrapper test ([9f69882](https://github.com/Akryum/histoire/commit/9f69882))
  - Fix search test ([2ca8b12](https://github.com/Akryum/histoire/commit/2ca8b12))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))

## v0.16.5

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.4...v0.16.5)


### 🩹 Fixes

  - **nuxt:** Build ([bb0c0fe](https://github.com/Akryum/histoire/commit/bb0c0fe))
  - **svelte:** Plugin build ([8d3872d](https://github.com/Akryum/histoire/commit/8d3872d))
  - **nuxt:** Don't stub out unenv ([#578](https://github.com/Akryum/histoire/pull/578))
  - **tailwind:** Allow different fontSize configuration values ([#580](https://github.com/Akryum/histoire/pull/580))

### 💅 Refactors

  - Switch to vitest ([772fae1](https://github.com/Akryum/histoire/commit/772fae1))

### 🏡 Chore

  - Update deps ([1fc4788](https://github.com/Akryum/histoire/commit/1fc4788))
  - Ignore cypress chaining rule ([#579](https://github.com/Akryum/histoire/pull/579))
  - Rename emits to emit ([dd61b3d](https://github.com/Akryum/histoire/commit/dd61b3d))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- László Czöndör <czondi@hotmail.com>
- Daniel Roe <daniel@roe.dev>

## v0.16.4

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.3...v0.16.4)


### 🚀 Enhancements

  - Add a Color Selector Control #30 ([#574](https://github.com/Akryum/histoire/pull/574), [#30](https://github.com/Akryum/histoire/issues/30))

### 🩹 Fixes

  - **svelte:** Add `svelte@^4.0.0` peer dependency option for `svelte` plugin ([#551](https://github.com/Akryum/histoire/pull/551), [#569](https://github.com/Akryum/histoire/pull/569))
  - **nuxt:** Pass nuxt runtimeConfig into nuxt app stub ([#494](https://github.com/Akryum/histoire/pull/494), [#567](https://github.com/Akryum/histoire/pull/567))
  - **nuxt:** Nuxt plugin error ([#527](https://github.com/Akryum/histoire/pull/527), [#575](https://github.com/Akryum/histoire/pull/575))
  - Adjust tree file path if it's a plugin ([#276](https://github.com/Akryum/histoire/pull/276), [#570](https://github.com/Akryum/histoire/pull/570))

### 🏡 Chore

  - Fix ecosystem-ci ([#576](https://github.com/Akryum/histoire/pull/576))
  - Rename example to svelte4 ([6dc6a3e](https://github.com/Akryum/histoire/commit/6dc6a3e))
  - Some renaming to svelte 4 ([ec4fdd7](https://github.com/Akryum/histoire/commit/ec4fdd7))

### ✅ Tests

  - **lint:** Fix ([34581fd](https://github.com/Akryum/histoire/commit/34581fd))
  - Fix nuxt test ([6dfceb0](https://github.com/Akryum/histoire/commit/6dfceb0))

### 🎨 Styles

  - Fixed typos in Console logs ([#577](https://github.com/Akryum/histoire/pull/577))

### 🤖 CI

  - Parallel vue 3 tests ([ab7de69](https://github.com/Akryum/histoire/commit/ab7de69))
  - Fix build ([9d8e81b](https://github.com/Akryum/histoire/commit/9d8e81b))
  - Remove build job ([6bbbe22](https://github.com/Akryum/histoire/commit/6bbbe22))

### ❤️  Contributors

- Michael Thomas 
- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Eduard Predescu ([@epr3](http://github.com/epr3))
- Guilherme Souza 
- Specialdoom 
- Hmt 
- Bjorn Lu <bjornlu.dev@gmail.com>

## v0.16.3

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.2...v0.16.3)


### 🚀 Enhancements

  - **plugin-percy:** Add option to delay pupeteer screenshot and modif… ([#559](https://github.com/Akryum/histoire/pull/559))

### 🩹 Fixes

  - **svelte:** Missing globby dep, fix #553 ([#553](https://github.com/Akryum/histoire/issues/553))

### 🏡 Chore

  - Fix pnpm version inconsistency ([#550](https://github.com/Akryum/histoire/pull/550))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Noel Schenk ([@noel-schenk](http://github.com/noel-schenk))
- 翠 / Green <green@sapphi.red>

## v0.16.2

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.1...v0.16.2)


### 🚀 Enhancements

  - Tailwind tokens support opacity modifier syntax color ([#526](https://github.com/Akryum/histoire/pull/526), [#525](https://github.com/Akryum/histoire/pull/525))

### 🩹 Fixes

  - Vite mergeConfig doesn't accept callback params ([dcd5d9f](https://github.com/Akryum/histoire/commit/dcd5d9f))

### 💅 Refactors

  - More readable code for tree config ([#539](https://github.com/Akryum/histoire/pull/539))

### 📖 Documentation

  - **config:** Add info about ionic binary files error ([#540](https://github.com/Akryum/histoire/pull/540))

### 🏡 Chore

  - Update to pnpm 8.6 ([6c4e4c7](https://github.com/Akryum/histoire/commit/6c4e4c7))

### 🤖 CI

  - Update release-tag action ([4bbaddb](https://github.com/Akryum/histoire/commit/4bbaddb))
  - Fix ci with vite 4.3 ([9209381](https://github.com/Akryum/histoire/commit/9209381))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- SerKo 
- Reslear <reslear@gmail.com>

## v0.16.1

[compare changes](https://github.com/Akryum/histoire/compare/v0.16.0...v0.16.1)


### 🩹 Fixes

  - **nuxt:** Add vite vue plugins if they are missing ([#517](https://github.com/Akryum/histoire/pull/517))
  - Bump histoire dependencies to 0.16.0 ([84a027e](https://github.com/Akryum/histoire/commit/84a027e))

### 🏡 Chore

  - Use workspace protocol more ([17c1347](https://github.com/Akryum/histoire/commit/17c1347))

### 🤖 CI

  - Update release-tag job ([4e3cdee](https://github.com/Akryum/histoire/commit/4e3cdee))
  - Allow manual release ([3512564](https://github.com/Akryum/histoire/commit/3512564))
  - Update release-tag ([7510557](https://github.com/Akryum/histoire/commit/7510557))
  - Fix netlify pnpm version ([1a1cc68](https://github.com/Akryum/histoire/commit/1a1cc68))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Roel Van Hintum 
- Daniel Roe <daniel@roe.dev>

## v0.16.0

[compare changes](https://github.com/Akryum/histoire/compare/v0.15.9...v0.16.0)


### 🚀 Enhancements

  - Update to vite 4.2 ([df3067d](https://github.com/Akryum/histoire/commit/df3067d))
  - Add booleanish checkbox ([#506](https://github.com/Akryum/histoire/pull/506))
  - Update jiti + update nuxt example ([d830e19](https://github.com/Akryum/histoire/commit/d830e19))

### 🩹 Fixes

  - **MD:** ⚠️  Set breaks to false in Markdown (default behavior) ([#457](https://github.com/Akryum/histoire/pull/457))
  - Histoire-vendors broken build ([#505](https://github.com/Akryum/histoire/pull/505))

### 🏡 Chore

  - Switch to pnpm-lock v6.0 ([c62fc6a](https://github.com/Akryum/histoire/commit/c62fc6a))

### 🤖 CI

  - Update release-notes workflow ([43b04d7](https://github.com/Akryum/histoire/commit/43b04d7))
  - Pin release-tag version ([dc26d0d](https://github.com/Akryum/histoire/commit/dc26d0d))
  - Update pnpm version in GH actions ([a75ffbd](https://github.com/Akryum/histoire/commit/a75ffbd))

#### ⚠️  Breaking Changes

  - **MD:** ⚠️  Set breaks to false in Markdown (default behavior) ([#457](https://github.com/Akryum/histoire/pull/457))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Hugo ATTAL <hugoattal@hotmail.fr>
- Sam Hulick

## v0.15.9

[compare changes](https://github.com/Akryum/histoire/compare/v0.15.8...v0.15.9)


### 🚀 Enhancements

  - **screenshot:** Add launchOptionsArgs to be able to pass args for c… ([#446](https://github.com/Akryum/histoire/pull/446))
  - **HstSelect:** Change `v-model` type to any ([#454](https://github.com/Akryum/histoire/pull/454))

### 🩹 Fixes

  - **docs:** Header anchors error when hash is chinese. fixes #460 ([#452](https://github.com/Akryum/histoire/pull/452), [#460](https://github.com/Akryum/histoire/issues/460))
  - **svelte:** Supplement missing member types ([#483](https://github.com/Akryum/histoire/pull/483))
  - **nuxt:** Do not render app pages alongside stories ([#472](https://github.com/Akryum/histoire/pull/472), [#473](https://github.com/Akryum/histoire/pull/473))
  - Ensuring that `threadsCount` results in an integer rather than a double when cpus is an odd number. (Fixes #469 ) ([#470](https://github.com/Akryum/histoire/pull/470), [#469](https://github.com/Akryum/histoire/issues/469))

### 📖 Documentation

  - Fix typo ([#447](https://github.com/Akryum/histoire/pull/447))

### 🏡 Chore

  - Add lint cache ([#401](https://github.com/Akryum/histoire/pull/401))
  - Upgrade to sheep 0.5.0 ([50ccd8e](https://github.com/Akryum/histoire/commit/50ccd8e))

### ❤️  Contributors

- Guillaume Chau ([@Akryum](http://github.com/Akryum))
- Tom English <tomrenglish@googlemail.com>
- Mehdi Lahlou ([@medfreeman](http://github.com/medfreeman))
- Acyza 
- Fw6 
- A474516631 <747362746@qq.com>
- Simon He 
- Justin Duke <me@jmduke.com>
- Kodai Nakamura ([@kdnk](http://github.com/kdnk))

## [0.15.8](https://github.com/Akryum/histoire/compare/v0.15.7...v0.15.8) (2023-02-18)


### Bug Fixes

* **vue3:** codegen v-model on simple reactive variable ([5701116](https://github.com/Akryum/histoire/commit/5701116c2527d14d23a96e2292e6500cd63033fe))



## [0.15.7](https://github.com/Akryum/histoire/compare/v0.15.6...v0.15.7) (2023-02-17)


### Bug Fixes

* hmr fix ([50bfd61](https://github.com/Akryum/histoire/commit/50bfd61bfb2e15306e8f14ee7dc0773a44eef8ab))
* load vite config in sequence rather than in parallel ([2a9cda8](https://github.com/Akryum/histoire/commit/2a9cda827a6a06591353b2a73085e72508214928))



## [0.15.6](https://github.com/Akryum/histoire/compare/v0.15.5...v0.15.6) (2023-02-17)


### Bug Fixes

* new variant not rendering in grid ([6e8ad86](https://github.com/Akryum/histoire/commit/6e8ad862dfd4ad23366308116a7a8aa2b4fbba91))



## [0.15.5](https://github.com/Akryum/histoire/compare/v0.15.4...v0.15.5) (2023-02-17)


### Bug Fixes

* **collect:** invalidate cache in all workers ([0cbf351](https://github.com/Akryum/histoire/commit/0cbf3517346a6ba5cf350d56a200c613e17ecbc0))
* sometimes initial page is blank ([14da639](https://github.com/Akryum/histoire/commit/14da6390a4b30ecb658b207fa8a85087f1035628))



## [0.15.4](https://github.com/Akryum/histoire/compare/v0.15.3...v0.15.4) (2023-02-16)


### Bug Fixes

* add replaceAll guard ([319f9aa](https://github.com/Akryum/histoire/commit/319f9aadf77793f6e0271ded78246103e3d38f58))
* dedupe addStory of same file ([9076776](https://github.com/Akryum/histoire/commit/90767765f027bbfcaf4539735139000386938667))
* **nuxt:** don't optimize @histoire/plugin-nuxt ([07397ed](https://github.com/Akryum/histoire/commit/07397ed5ea8dddbe00c37bb074688a04206aa7e1))



## [0.15.3](https://github.com/Akryum/histoire/compare/v0.15.2...v0.15.3) (2023-02-15)


### Features

* **vue3:** codegen: handle boolean props ([22b7456](https://github.com/Akryum/histoire/commit/22b74563afa38f31cd6818a32865cd79d528f16c))



## [0.15.2](https://github.com/Akryum/histoire/compare/v0.15.1...v0.15.2) (2023-02-15)


### Bug Fixes

* **controls:** mark value props as optional ([328f7c6](https://github.com/Akryum/histoire/commit/328f7c629c877f29ddd8b97968122dc5eb1f9039))


### Features

* grid copy icon button ([6a3aa4b](https://github.com/Akryum/histoire/commit/6a3aa4b2a070ea67f3bf40a410039c9349286835))



## [0.15.1](https://github.com/Akryum/histoire/compare/v0.15.0...v0.15.1) (2023-02-15)


### Bug Fixes

* remove console.log ([97ee0fb](https://github.com/Akryum/histoire/commit/97ee0fb2390b91e50be4b9ddec9b4ea1c44d77fd))



# [0.15.0](https://github.com/Akryum/histoire/compare/v0.14.2...v0.15.0) (2023-02-15)


### Bug Fixes

* **vue3:** errors in grid layout when adding new variants ([4f693fb](https://github.com/Akryum/histoire/commit/4f693fb483c54f6ce2f00425dbec209cdbe37997))


### Features

* **nuxt:** improve nuxt env stub ([#443](https://github.com/Akryum/histoire/issues/443)) ([b73b2da](https://github.com/Akryum/histoire/commit/b73b2dab7455f245d52d79e659ae1481a60ab492))
* **config:** `build.excludeFromVendorsChunk`
* **config:** `viteNodeInlineDeps` now also supports `string` in the array



## [0.14.2](https://github.com/Akryum/histoire/compare/v0.14.1...v0.14.2) (2023-02-11)


### Bug Fixes

* **vue3:** move change-case to deps ([905d004](https://github.com/Akryum/histoire/commit/905d004da80e1df47168f60814ae81cb980c01d5))


### Features

* **svelte:** auto generate story file from component ([007c31c](https://github.com/Akryum/histoire/commit/007c31ccdde3629b7cf78bf36b3bce49251a62b7))



## [0.14.1](https://github.com/Akryum/histoire/compare/v0.14.0...v0.14.1) (2023-02-10)


### Bug Fixes

* ERR_UNSUPPORTED_ESM_URL_SCHEME, fix [#440](https://github.com/Akryum/histoire/issues/440) ([7d1c2e4](https://github.com/Akryum/histoire/commit/7d1c2e41a32425b40dafea1347ed5ae7120fae27))
* **types:** HstVue not found in vue plugin, fix [#449](https://github.com/Akryum/histoire/issues/449) ([fd72c48](https://github.com/Akryum/histoire/commit/fd72c480e4a6cce7f0aefee6d7a7a6b6f556513d))
* use sessionStorage storeColorScheme, fix [#444](https://github.com/Akryum/histoire/issues/444) ([b3c836d](https://github.com/Akryum/histoire/commit/b3c836d9e6ddae564b89464e6910c55af4dbfe54))


### Features

* theme.darkClass and deprecate sandboxDarkClass, fix [#442](https://github.com/Akryum/histoire/issues/442) ([6ea5bbe](https://github.com/Akryum/histoire/commit/6ea5bbed0cd0da0bf7afd0b9721c2b2fc2b5738e))



# [0.14.0](https://github.com/Akryum/histoire/compare/v0.13.2...v0.14.0) (2023-02-10)


### Features

* docs open in editor button ([b2c6f5d](https://github.com/Akryum/histoire/commit/b2c6f5dad73e61c2532a4f140b565aca73734483))
* open in editor button ([da9b4a3](https://github.com/Akryum/histoire/commit/da9b4a3891b58ecc6cb5e9c531d8d2b543232fcf))
* open in editor command in search ([c161d15](https://github.com/Akryum/histoire/commit/c161d15e2d1fb03e5f865d33a18f82336b9f8e45))
* **vue3:** auto generate story from component ([162d05f](https://github.com/Akryum/histoire/commit/162d05f193043ead116e39d9e93fb30fd875a92c))



## [0.13.2](https://github.com/Akryum/histoire/compare/v0.13.1...v0.13.2) (2023-02-08)


### Features

* **build:** output story data in histoire.json ([7ce2088](https://github.com/Akryum/histoire/commit/7ce208869ae9102023bfd2b46113d5d50d922e42))
* **cli:** add --open to dev command, fix [#257](https://github.com/Akryum/histoire/issues/257) ([876161b](https://github.com/Akryum/histoire/commit/876161b47579130cd9443dfa5e65d9289089fd6a))
* Dark mode API and config, fix [#388](https://github.com/Akryum/histoire/issues/388) ([#438](https://github.com/Akryum/histoire/issues/438) ([683e6ba](https://github.com/Akryum/histoire/commit/683e6bae8c8fc9eb19d380fedc76dbdd8994df8b))



## [0.13.1](https://github.com/Akryum/histoire/compare/v0.13.0...v0.13.1) (2023-02-08)


### Bug Fixes

* **build:** force disable ssr, fix [#427](https://github.com/Akryum/histoire/issues/427) ([3d72efd](https://github.com/Akryum/histoire/commit/3d72efd121098ba0c13ac3d59f3e4900a51269c3))
* **build:** force manualChunks option, fix [#427](https://github.com/Akryum/histoire/issues/427) ([bd9296e](https://github.com/Akryum/histoire/commit/bd9296e267dfa8678532f10b00ab575f98aa9018))
* **dev:** HMR can be caught by node server, fix [#436](https://github.com/Akryum/histoire/issues/436) ([2d5b3c8](https://github.com/Akryum/histoire/commit/2d5b3c81cad143a18967a61cbf540686f0861b33))



# [0.13.0](https://github.com/Akryum/histoire/compare/v0.12.4...v0.13.0) (2023-02-05)


### Bug Fixes

* **build:** Cannot read properties of undefined (reading 'isCollecting') ([2208e31](https://github.com/Akryum/histoire/commit/2208e310adbc59e3fa5e53a757cbf470603c077a))
* **HstButtonGroup:** not respecting options order ([2bbfc1d](https://github.com/Akryum/histoire/commit/2bbfc1de8845be66b8c4ba6fdff567e031d2212a))
* **HstSelect:** support array of numbers, fix [#423](https://github.com/Akryum/histoire/issues/423) ([b7cc168](https://github.com/Akryum/histoire/commit/b7cc1684bb136127f70a5201be81d6804d1dc3cc))
* isCollecting not working ([4f6427c](https://github.com/Akryum/histoire/commit/4f6427cd5ed19f53688eee823596ba55f1faad13))
* **svelte-control-elements:** textarea capitalization typo on interface ([#413](https://github.com/Akryum/histoire/issues/413)) ([fbbc58f](https://github.com/Akryum/histoire/commit/fbbc58f2700b7ba437c5846032b65239d1c7306c))
* tailwind tokens not working with pnpm, fix [#282](https://github.com/Akryum/histoire/issues/282) ([f155491](https://github.com/Akryum/histoire/commit/f15549195a193b62c6dd10c9055297243c676fcf))
* **vue3:** codegen v-model on prop with dash in name ([c53ea61](https://github.com/Akryum/histoire/commit/c53ea61579d24295a135444ca612a282186ad6ea))


### Features

* **pinceau:** support Pinceau as Design System ([#309](https://github.com/Akryum/histoire/issues/309)) ([d23a541](https://github.com/Akryum/histoire/commit/d23a541f3528f355be2857c8325b98750cfb9025))
* update to vite 4.1, fix [#434](https://github.com/Akryum/histoire/issues/434) ([86e08d1](https://github.com/Akryum/histoire/commit/86e08d1b001e6368fe97541e55bc3ea09da78c84))
* **vite-node:** enable CJS fallback ([71be82a](https://github.com/Akryum/histoire/commit/71be82ae33167714b326d58ec5e3ce22834ddf31))
* **vue:** remove unknown components warnings ([47517f8](https://github.com/Akryum/histoire/commit/47517f81a9bbfe0f34d9566a05d3a233b080f6d9))



## [0.12.4](https://github.com/Akryum/histoire/compare/v0.12.3...v0.12.4) (2022-12-23)


### Bug Fixes

* custom controls taking too much space ([59d1153](https://github.com/Akryum/histoire/commit/59d11533848701a1ae6030413d58317ffd9715f2))



## [0.12.3](https://github.com/Akryum/histoire/compare/v0.12.2...v0.12.3) (2022-12-23)


### Bug Fixes

* **tree:** minus icon not displayed on Firefox ([e12c81f](https://github.com/Akryum/histoire/commit/e12c81f1cdd6083f3e13b21b148d8797fcec394c))



## [0.12.2](https://github.com/Akryum/histoire/compare/v0.12.1...v0.12.2) (2022-12-20)


### Bug Fixes

* folder icon size ([118dc47](https://github.com/Akryum/histoire/commit/118dc4732baf6a6a9e6dd8d4cf6df5957f34e20e))
* vite client resolve error (temporary fix) ([155ac88](https://github.com/Akryum/histoire/commit/155ac881861484fdcb07ee700fabaee74914d4d2)), closes [#409](https://github.com/Akryum/histoire/issues/409)



## [0.12.1](https://github.com/Akryum/histoire/compare/v0.12.0...v0.12.1) (2022-12-20)


### Bug Fixes

* **docs:** header anchors with routerMode hash ([c729f6b](https://github.com/Akryum/histoire/commit/c729f6ba0e40774dbc5c155ff0b29d772516a154))
* **docs:** scroll to top ([18b0353](https://github.com/Akryum/histoire/commit/18b0353b35f6dfa6a03457a2e3e6b15ddf2c71d1))
* **docs:** scroll to URL anchor ([68de7e2](https://github.com/Akryum/histoire/commit/68de7e2266684364d016eb04f4dde3e598480458))



# [0.12.0](https://github.com/Akryum/histoire/compare/v0.11.9...v0.12.0) (2022-12-19)


### Bug Fixes

* builtin controls component types ([98d0713](https://github.com/Akryum/histoire/commit/98d07132af24135e2d2678a72d484adc6a0a32c7))
* **config:** throw -> warn for file check ([2d0f8dd](https://github.com/Akryum/histoire/commit/2d0f8dd3151f07748d7f1ae44dc012f829ed163d))
* missing null check [#389](https://github.com/Akryum/histoire/issues/389) ([#390](https://github.com/Akryum/histoire/issues/390)) ([62b3fd5](https://github.com/Akryum/histoire/commit/62b3fd5c8edd8201294dd8aa7b71b03874906e16))
* missing types components in global components ([#366](https://github.com/Akryum/histoire/issues/366)) ([041922c](https://github.com/Akryum/histoire/commit/041922c6fbd3ff62ebb2bf2137bf41b29ca73266))
* **vue2:** shared controls not working, fix [#266](https://github.com/Akryum/histoire/issues/266) ([2210c51](https://github.com/Akryum/histoire/commit/2210c5103e8b4102d2d978536d80291b5e8e7afc))


### Features

* complete transition to shiki-es ([7c2133d](https://github.com/Akryum/histoire/commit/7c2133d0b96cd156d863e2326fc1cec5513afff6))
* **config:** collectMaxThreads ([5008ecb](https://github.com/Akryum/histoire/commit/5008ecb8a352e8d186a4e88c9e368c59754514bd))
* **config:** resolve theme files + check exist ([3e85496](https://github.com/Akryum/histoire/commit/3e854966b00b8fb3306423197784f880a98aed0b))
* **sveltekit:** upgraded sveltekit support to svelltekit v1.0.0 (fix [#392](https://github.com/Akryum/histoire/issues/392), [#397](https://github.com/Akryum/histoire/issues/397)) ([#402](https://github.com/Akryum/histoire/issues/402)) ([e7e5993](https://github.com/Akryum/histoire/commit/e7e5993d2abfa71821b3584694bd3af8f87feec6))
* **tree:** new folder and group design ([afa305e](https://github.com/Akryum/histoire/commit/afa305ec98920fbec02ffae5484d36227c66b04b))
* upgrade to rollup 3 and vite 4 ([#404](https://github.com/Akryum/histoire/issues/404)) ([e389cb0](https://github.com/Akryum/histoire/commit/e389cb07667c88077792e47fbfa2f0b61e5de511))



## [0.11.9](https://github.com/Akryum/histoire/compare/v0.11.8...v0.11.9) (2022-12-03)


### Bug Fixes

* **grid:** scroll not loading additional variants ([58fe7e5](https://github.com/Akryum/histoire/commit/58fe7e5c890a9f01c8964028d417581c44dcaa80))
* state not syncing in iframe mode, fix [#361](https://github.com/Akryum/histoire/issues/361) ([4b7fe0c](https://github.com/Akryum/histoire/commit/4b7fe0c8bdfad405dce6e74e548ce34eb34e4bf9))
* switch to shiki-es ([2a63502](https://github.com/Akryum/histoire/commit/2a6350233bd0b6ba47e90bb5f122813f4b5d5a32))



## [0.11.8](https://github.com/Akryum/histoire/compare/v0.11.7...v0.11.8) (2022-12-03)


### Bug Fixes

* non-iframe scrolling, fix [#386](https://github.com/Akryum/histoire/issues/386) ([2c3981c](https://github.com/Akryum/histoire/commit/2c3981cc084e2b9a8e253d7b3767933498e94d47))
* select overflowing the screen, fix [#374](https://github.com/Akryum/histoire/issues/374) ([2e22c18](https://github.com/Akryum/histoire/commit/2e22c18fa41207d6f35c1f05be3312f47de22069))


### Features

* use jsdom instead of happydom ([e4213d3](https://github.com/Akryum/histoire/commit/e4213d3ffb25c40c395c531dea9a5094bff1973b)), closes [#355](https://github.com/Akryum/histoire/issues/355)


### Reverts

* vite-node auto-inline, fix [#353](https://github.com/Akryum/histoire/issues/353) ([edf46b3](https://github.com/Akryum/histoire/commit/edf46b3bc9b912100de60508f217796316eba6f4))



## [0.11.7](https://github.com/Akryum/histoire/compare/v0.11.6...v0.11.7) (2022-11-12)


### Bug Fixes

* build error ([91b48a1](https://github.com/Akryum/histoire/commit/91b48a152ad637149420621452b7d05233a1ff49))
* config changes not applied on auto restart ([a54efad](https://github.com/Akryum/histoire/commit/a54efadcdc4bc0dda5f2f853608475768360fb00))
* grid scroll height not being reset when switcing story ([875cf7d](https://github.com/Akryum/histoire/commit/875cf7d45afe4573dd2ec9d2df969b1c22ccb68e))
* grid with % size glitching ([ef51ccc](https://github.com/Akryum/histoire/commit/ef51ccc3f01ced96608a51b9964f60bdd7e832b6))
* not restarting on vite config change ([c5fb953](https://github.com/Akryum/histoire/commit/c5fb95300fe240804febc23ab93bec89cb962a59))
* **percy:** puppeteer import, fix [#330](https://github.com/Akryum/histoire/issues/330) ([c199ad4](https://github.com/Akryum/histoire/commit/c199ad4b21af725283ff014491cdc9a2bd4f1243))
* remove overflow tailwind classes from sandbox, fix [#351](https://github.com/Akryum/histoire/issues/351) ([a326a6a](https://github.com/Akryum/histoire/commit/a326a6a9522fd8437f0abfb6280590b0d404a05e))
* remove vite-plugin-inspect ([df6a7fb](https://github.com/Akryum/histoire/commit/df6a7fbb0b45abd09e80511f24cf859ae431c99d))
* setupFile.browser only being also applied to server, related to [#323](https://github.com/Akryum/histoire/issues/323) ([833d086](https://github.com/Akryum/histoire/commit/833d0862de5d5b456e8024264ef94a99d87ee202))
* **svelte:** dynamic source, fix [#344](https://github.com/Akryum/histoire/issues/344) ([11e0432](https://github.com/Akryum/histoire/commit/11e04323f346c0fc0ca4c9d1874b32945261f490))
* **svelte:** state sync: ignore undefined, HTMLElement and SvelteComponents, fix [#346](https://github.com/Akryum/histoire/issues/346) ([755ac0d](https://github.com/Akryum/histoire/commit/755ac0d846bde9547031f30bceb26b079ccc8067))



## [0.11.6](https://github.com/Akryum/histoire/compare/v0.11.5...v0.11.6) (2022-10-26)


### Bug Fixes

* **grid:** update column count when content size changes ([0786a57](https://github.com/Akryum/histoire/commit/0786a57ea2019d6bee9285d4d18f54b67e5cd1dc))
* prevent collecting loop ([ad6c652](https://github.com/Akryum/histoire/commit/ad6c6526e6aab6de11ab3e1dcf42485377c7604f))
* **svelte:** controls not rendering in variant > controls slot ([c88c5d8](https://github.com/Akryum/histoire/commit/c88c5d83828d599684bf3e4fe52fbd4604303d64))


### Features

* add components class (fix [#203](https://github.com/Akryum/histoire/issues/203)) ([#337](https://github.com/Akryum/histoire/issues/337)) ([c85126e](https://github.com/Akryum/histoire/commit/c85126efea5744cc9bb830b5059e2d436cc991b1))
* add size hint, fix [#329](https://github.com/Akryum/histoire/issues/329) ([#336](https://github.com/Akryum/histoire/issues/336)) ([df859a9](https://github.com/Akryum/histoire/commit/df859a98716fe2e45614fe4917b06216d1186969))
* backgroundPresets: add contrast color ([#335](https://github.com/Akryum/histoire/issues/335)) ([c7ced23](https://github.com/Akryum/histoire/commit/c7ced23e16c950cc2f6202edfad6dc7337ff81b8))
* change default font to Noto Sans Display ([23be901](https://github.com/Akryum/histoire/commit/23be901f559ed8db9eb9e1ab98d6fa16d9fb7bfe))
* **config:** autoApplyContrastColor ([f045444](https://github.com/Akryum/histoire/commit/f045444fe475bcf8c2fe4c9d39632fd74596214f))
* **md:** links to other stories, fix [#265](https://github.com/Akryum/histoire/issues/265) ([c73792c](https://github.com/Akryum/histoire/commit/c73792c7b8c19562e6adecdddee41d59e030e930))



## [0.11.5](https://github.com/Akryum/histoire/compare/v0.11.4...v0.11.5) (2022-10-14)


### Bug Fixes

* add optimize shiki in case of pnpm shamefully hoist ([a1014ab](https://github.com/Akryum/histoire/commit/a1014ab2b0a54243b0742f3dbe059c278f669ca0))



## [0.11.4](https://github.com/Akryum/histoire/compare/v0.11.3...v0.11.4) (2022-10-12)


### Bug Fixes

* pin flexsearch version, fix [#322](https://github.com/Akryum/histoire/issues/322) ([ec5d3cb](https://github.com/Akryum/histoire/commit/ec5d3cb8ba1cb204323411b4e3727b679c1fad9f))



## [0.11.3](https://github.com/Akryum/histoire/compare/v0.11.2...v0.11.3) (2022-10-09)


### Bug Fixes

* config dev port (fix [#317](https://github.com/Akryum/histoire/issues/317)) ([#318](https://github.com/Akryum/histoire/issues/318)) ([095d516](https://github.com/Akryum/histoire/commit/095d51655891e091af5e5fbc93db725d9050682d))
* missing dark class when layout.iframe option is false ([#267](https://github.com/Akryum/histoire/issues/267)) ([e0d1854](https://github.com/Akryum/histoire/commit/e0d1854b59434de11703726ec6a5f7ebabc50ec6))
* **sveltekit:** md file broken rendering, fix [#321](https://github.com/Akryum/histoire/issues/321) ([082ad07](https://github.com/Akryum/histoire/commit/082ad07959eb4312996fb909ebdce27a8e232ca4))
* **svelte:** variantState should not be modified by component internal state ([#271](https://github.com/Akryum/histoire/issues/271)) ([af78b46](https://github.com/Akryum/histoire/commit/af78b463405c1fa43980242d9bd83ee6008be421))


### Features

* add JSON control ([#319](https://github.com/Akryum/histoire/issues/319)) ([a9d9701](https://github.com/Akryum/histoire/commit/a9d97017250262de1ccae9107e074181bfc53c5f)), closes [#30](https://github.com/Akryum/histoire/issues/30)
* add vite-plugin-inspect ([3cb13d0](https://github.com/Akryum/histoire/commit/3cb13d0ffb4a3f60cf6ef78e4478d8b523c3754a))
* button to change text direction, fix [#236](https://github.com/Akryum/histoire/issues/236) ([d7fe643](https://github.com/Akryum/histoire/commit/d7fe643f404e43563d6d1e7efea89f952e5395db))
* **config:** allow only setupFile.browser or .server ([79f2bd4](https://github.com/Akryum/histoire/commit/79f2bd4d3fb65d93014b579bb12be09d4c3dd0bf))


### Performance Improvements

* collect performance improvements ([e39d958](https://github.com/Akryum/histoire/commit/e39d958cc700ea3218b9aa93a757a3ae83604f0c))
* improve startup time ([19e9309](https://github.com/Akryum/histoire/commit/19e930994e263000512842a7c15782f2a0ae7700))



## [0.11.2](https://github.com/Akryum/histoire/compare/v0.11.1...v0.11.2) (2022-10-06)


### Bug Fixes

* **grid:** gradient is cut off ([7aa006a](https://github.com/Akryum/histoire/commit/7aa006a123900cd6215fef7f20ac0a712ffca931))



## [0.11.1](https://github.com/Akryum/histoire/compare/v0.11.0...v0.11.1) (2022-10-06)


### Bug Fixes

* **controls:** display toolbar when no custom controls ([51d0f26](https://github.com/Akryum/histoire/commit/51d0f260990103831e12c650ce098f0ef92115b4))
* missing gradient in grid view ([d6431de](https://github.com/Akryum/histoire/commit/d6431dedc382145880b40e140d5926e9541d37e1))


### Features

* add buttons controls ([#312](https://github.com/Akryum/histoire/issues/312)) ([7bc1b60](https://github.com/Akryum/histoire/commit/7bc1b6030bd344c23bb95b91d8bc3210708143e3))
* add checkbox list ([#310](https://github.com/Akryum/histoire/issues/310)) ([ad39f96](https://github.com/Akryum/histoire/commit/ad39f96a9dfe15a49e59591d01e3fb2c8abf3dbf)), closes [#30](https://github.com/Akryum/histoire/issues/30)
* center grids ([527f285](https://github.com/Akryum/histoire/commit/527f28550aad139b146d45f11a6cac01568b1efd))
* **grid:** open in new tab ([e828f8c](https://github.com/Akryum/histoire/commit/e828f8cbcdee2dd0201f407c95d9a63bb9d569ff))
* **grid:** preview background ([b2b0583](https://github.com/Akryum/histoire/commit/b2b05836fb0ebbd39c4e1a73bb72cc1baec1c6ce))



# [0.11.0](https://github.com/Akryum/histoire/compare/v0.10.7...v0.11.0) (2022-10-03)


### Bug Fixes

* add client exports to histoire package ([b2547ce](https://github.com/Akryum/histoire/commit/b2547ce0a6b2ec6b3f1808f8b455b3d95acdb1c1))
* changed generated id because of switch to change-case ([710f0dd](https://github.com/Akryum/histoire/commit/710f0dd19ea5f6d81e50037299bfe0588a11a2c3))
* **config:** enable ESM resolve for jiti ([0ce9796](https://github.com/Akryum/histoire/commit/0ce97964d4adbb3436947d431ca58bc3a3d102d3))
* **config:** handle plugins undefined ([5b03c05](https://github.com/Akryum/histoire/commit/5b03c051904c0bd3c6f441532894b18dd28893af))
* force optimize vscode-textmate, fix [#285](https://github.com/Akryum/histoire/issues/285) ([84f6467](https://github.com/Akryum/histoire/commit/84f64670ac0aa8bb6a8d64dbcc7e655af4a8474b))
* improve story/md deletion handling ([e85af38](https://github.com/Akryum/histoire/commit/e85af38e8c7b4d623b34dd71024cc8be8adff418))
* **md:** adding new markdown files HMR ([709ee34](https://github.com/Akryum/histoire/commit/709ee34d911ce0c458c9d0359e5af544c25bfb75))
* **md:** cannot resolve markdown file ([b92641c](https://github.com/Akryum/histoire/commit/b92641cd08e8ea0803ffffea33139a4eede33715))
* screenshot overwritten, use size in filename ([#299](https://github.com/Akryum/histoire/issues/299)) ([d50608a](https://github.com/Akryum/histoire/commit/d50608a2bd43dcc37628c7278455b98a17f37ab0))
* use jitsi to load config ([e819ce4](https://github.com/Akryum/histoire/commit/e819ce4d467b37afb8799fc8b16c15e16e1b3f80))


### Features

* call setupFile on server + auto-inline deps in vite-node ([49546dc](https://github.com/Akryum/histoire/commit/49546dc0faacbc2dcc6ff6e66413d1150b073e41))
* **config:** allow different setupFile for server-side ([3103374](https://github.com/Akryum/histoire/commit/3103374d6d28e6a2c5af33c41a8fe4d924c461a7))
* **config:** defaultStoryProps ([c7e39b8](https://github.com/Akryum/histoire/commit/c7e39b87029743a752b5abdbb194f7b3080d63ec))
* isCollecting(), fix [#233](https://github.com/Akryum/histoire/issues/233) ([e3cd92a](https://github.com/Akryum/histoire/commit/e3cd92a034ad5557d130f2c612d8ad4257892ca1))
* **md:** change default md file icon ([a3894cd](https://github.com/Akryum/histoire/commit/a3894cd9d94d9f41ed497c8d00772c8cf508205b))
* **md:** improved inline code style ([b9a1e82](https://github.com/Akryum/histoire/commit/b9a1e8268b672e7f59cfac83e14e27d12bc53d12))
* **nuxt:** add stubs for `useNuxtApp` and `NuxtLink` ([#307](https://github.com/Akryum/histoire/issues/307)) ([8aca3c2](https://github.com/Akryum/histoire/commit/8aca3c2dfdf3446957c9876ba1b40537cd1fd4e2))
* rename hstEvent to logEvent ([b1cb7d0](https://github.com/Akryum/histoire/commit/b1cb7d092716e15d0e74724c67afac50dfcc3615))
* static source code, fix [#238](https://github.com/Akryum/histoire/issues/238) ([8887c70](https://github.com/Akryum/histoire/commit/8887c70332dfc38a8d9a37bd62621a7c318e18d7))
* **svelte:** Hst prop typing ([287193b](https://github.com/Akryum/histoire/commit/287193b69812dbd07ae66f81ea0d04c23572a293)), closes [#289](https://github.com/Akryum/histoire/issues/289)
* updated design ([afcb244](https://github.com/Akryum/histoire/commit/afcb244ab373f8dfda34e57529e869c188a95f25))


### Performance Improvements

* improve story list updates speed ([5c4347d](https://github.com/Akryum/histoire/commit/5c4347db765c2c7a81a7a7b0d4fe6b7f8b382365))


### Reverts

* switch back to non-conventional virtual ids ([dc4e83b](https://github.com/Akryum/histoire/commit/dc4e83bd415b462133542065b2df88be59b071f0))



## [0.10.7](https://github.com/Akryum/histoire/compare/v0.10.6...v0.10.7) (2022-08-23)


### Bug Fixes

* **vue3:** codegen: custom directive breaking, fix [#258](https://github.com/Akryum/histoire/issues/258) ([37d983a](https://github.com/Akryum/histoire/commit/37d983a382c65aca7f8fd312ee79df86937d7cf2))



## [0.10.6](https://github.com/Akryum/histoire/compare/v0.10.5...v0.10.6) (2022-08-23)


### Bug Fixes

* supress 'dynamic import cannot be analyzed' warning ([4f8b422](https://github.com/Akryum/histoire/commit/4f8b42273eec17cf67401b43071b183dc52dc61d))
* **svelte3:** Class constructors cannot be invoked without 'new' ([fc10cd8](https://github.com/Akryum/histoire/commit/fc10cd87548d2b2ef604b62f520e0fb570c7f464))
* **vue2:** syncing refs ([29ac9a1](https://github.com/Akryum/histoire/commit/29ac9a116bb96309b32edc2572cb7a868db2fa6a))
* **vue:** vue 2 docs custom blocks, fix [#251](https://github.com/Akryum/histoire/issues/251) ([709d0b8](https://github.com/Akryum/histoire/commit/709d0b8c1b70e85f9ed0925c6b1f1f8216c05cb4))


### Features

* **config:** viteIgnorePlugins ([f5ac175](https://github.com/Akryum/histoire/commit/f5ac175998ab86cfd77a53a9dc4232b50005db6d))
* support sveltekit, fix [#241](https://github.com/Akryum/histoire/issues/241) ([59f00c2](https://github.com/Akryum/histoire/commit/59f00c2cf8735b31dd510668c33a411fd0b58aa5))



## [0.10.5](https://github.com/Akryum/histoire/compare/v0.10.4...v0.10.5) (2022-08-23)


### Bug Fixes

* compatible with nested tailwind color (fix [#200](https://github.com/Akryum/histoire/issues/200)) ([#253](https://github.com/Akryum/histoire/issues/253)) ([fb23942](https://github.com/Akryum/histoire/commit/fb23942c3913ad317d31dc48e02c814a0f841d4d))
* **plugin:** replace `:` with `_` to prevent issue on Windows, fix [#256](https://github.com/Akryum/histoire/issues/256) ([69c41c5](https://github.com/Akryum/histoire/commit/69c41c5c37aff7684d5201f6fd63e001f01f400c))



## [0.10.4](https://github.com/Akryum/histoire/compare/v0.10.3...v0.10.4) (2022-08-17)


### Bug Fixes

* **nuxt:** resolve vite config after all modules have injected plugins ([#246](https://github.com/Akryum/histoire/issues/246)) ([cefa4f9](https://github.com/Akryum/histoire/commit/cefa4f91ecca2efa6fd8720c1295e40aff943b95))
* postMessage error, fix [#250](https://github.com/Akryum/histoire/issues/250) ([0f5b400](https://github.com/Akryum/histoire/commit/0f5b40047efd15bda2946af1647a4563a38cebf3))



## [0.10.3](https://github.com/Akryum/histoire/compare/v0.10.2...v0.10.3) (2022-08-16)


### Bug Fixes

* global setup token `,` error, fix [#244](https://github.com/Akryum/histoire/issues/244) ([ca080ad](https://github.com/Akryum/histoire/commit/ca080ad7b94083e94ac7496dcfaa0c1613421f41))
* **types:** shim @histoire/app, fix [#226](https://github.com/Akryum/histoire/issues/226) ([6250b85](https://github.com/Akryum/histoire/commit/6250b853f53348b9fdf3db6d96ad6803e6647b74))



## [0.10.2](https://github.com/Akryum/histoire/compare/v0.10.1...v0.10.2) (2022-08-13)


### Bug Fixes

* re-export vendors, fix [#239](https://github.com/Akryum/histoire/issues/239) ([2f3e49a](https://github.com/Akryum/histoire/commit/2f3e49ad16c40fca905b3e626734cc97fd651a85))
* use a specific cache folder for histoire, fix [#96](https://github.com/Akryum/histoire/issues/96) ([c0c874e](https://github.com/Akryum/histoire/commit/c0c874e6785014a25232b2574e29eaa745f21d13))



## [0.10.1](https://github.com/Akryum/histoire/compare/v0.10.0...v0.10.1) (2022-08-13)


### Bug Fixes

* broken tailwind tokens ([626176a](https://github.com/Akryum/histoire/commit/626176afaf1cbf8657bddd105bee4dc26092de77))
* exclude @histoire/vendors from optimize ([a9171d4](https://github.com/Akryum/histoire/commit/a9171d48aadc54b03ced2eb8988d274b56037cc0))



# [0.10.0](https://github.com/Akryum/histoire/compare/v0.9.6...v0.10.0) (2022-08-12)


### Bug Fixes

* do not add target blank to urls that start with # in markdown ([#235](https://github.com/Akryum/histoire/issues/235)) ([4abb77f](https://github.com/Akryum/histoire/commit/4abb77f778f5bd282bb6f02f69b5b8d8e3a90d63))
* escape paths on Windows ([976eae8](https://github.com/Akryum/histoire/commit/976eae8922c3f483da6b1a53173355a2768bc6ab))
* **types:** ServerStory.layout ([6eaf15c](https://github.com/Akryum/histoire/commit/6eaf15cea911de6bc087eb3ff4edc0e355950876))


### Features

* change default port to 6006 ([54241e3](https://github.com/Akryum/histoire/commit/54241e3553eee63a82fbc00fae39cd68e017ecf6))
* index markdown files into search ([e6529a5](https://github.com/Akryum/histoire/commit/e6529a5ec5ba588eff2e677b2a6e04c52698137f))
* markdown files, fix [#237](https://github.com/Akryum/histoire/issues/237) ([c92a382](https://github.com/Akryum/histoire/commit/c92a3828a2866092de7ffcf4e39837171d806216))
* **plugin:** defaultConfig hook ([c31bc74](https://github.com/Akryum/histoire/commit/c31bc749796640a21cbef77b558a6455c3d67dc0))
* **search:** auto open docs tab if search result is from docs ([0d0d02f](https://github.com/Akryum/histoire/commit/0d0d02f2eb670ad30b149cd9d633f2093fb613f3))
* svelte support ([#232](https://github.com/Akryum/histoire/issues/232)) ([d160204](https://github.com/Akryum/histoire/commit/d160204f31d6a5486359b74a7babbf59502cdf66))
* upgrade to vite 3 ([bdff4a4](https://github.com/Akryum/histoire/commit/bdff4a471ee8fcbb86a78fdfe7eccdecabe0bdae))



## [0.9.6](https://github.com/Akryum/histoire/compare/v0.9.5...v0.9.6) (2022-08-10)


### Bug Fixes

* add key to generic render/mount, fix [#231](https://github.com/Akryum/histoire/issues/231) ([203f7a9](https://github.com/Akryum/histoire/commit/203f7a921eaff9e8233cc1c6c19a1ad71ab3b633))
* **iframe:** variant.previewReady wasn't reeset to false ([4f52b45](https://github.com/Akryum/histoire/commit/4f52b45398cce5cbfc3d66e2380bd138b061bcd9))
* **state preset:** use structured cloning when applying ([10b1b4b](https://github.com/Akryum/histoire/commit/10b1b4b2f521c966248f81d84e24885286c6e23d))
* **state preset:** wait for controls render ([e31002d](https://github.com/Akryum/histoire/commit/e31002d534647115d61a6a66a3b68f7909dc9568))



## [0.9.5](https://github.com/Akryum/histoire/compare/v0.9.4...v0.9.5) (2022-08-10)


### Bug Fixes

* optimize flexsearch ([7babe9b](https://github.com/Akryum/histoire/commit/7babe9be205c56af6f515ceec0e22650abd2ffb2))



## [0.9.4](https://github.com/Akryum/histoire/compare/v0.9.3...v0.9.4) (2022-08-10)


### Bug Fixes

* remove shiki deps from direct deps ([70f36c9](https://github.com/Akryum/histoire/commit/70f36c9ac801544b71efe09e511abd11b7362b3f))



## [0.9.3](https://github.com/Akryum/histoire/compare/v0.9.2...v0.9.3) (2022-08-10)


### Bug Fixes

* optimize histoire deps ([8de066e](https://github.com/Akryum/histoire/commit/8de066eae29a45786fe604b1558f7aabc8ec074d))



## [0.9.2](https://github.com/Akryum/histoire/compare/v0.9.1...v0.9.2) (2022-08-10)


### Bug Fixes

* allow require.resolve @histoire/controls ([2717442](https://github.com/Akryum/histoire/commit/27174425f86e19c294d8d39bca372016745a15db))
* import of flexsearch, fix [#227](https://github.com/Akryum/histoire/issues/227) ([1b44bb6](https://github.com/Akryum/histoire/commit/1b44bb66b7086ea7e2625de8890624a6919b8a01))
* **plugin:** initialize context before calling onDev ([ed0d5b8](https://github.com/Akryum/histoire/commit/ed0d5b8b60428f587d4f87749e4818424edb1327))
* remove forced deps optimize ([234c8c1](https://github.com/Akryum/histoire/commit/234c8c1777e4b56e446c9f06ee22c9fae81fd267))
* rename tailwind plugin with builtin: prefix ([295fc59](https://github.com/Akryum/histoire/commit/295fc59528ecc8ccafb37744d293eb44a023f513))
* sourcecode pane crashing if no generated source code ([1517832](https://github.com/Akryum/histoire/commit/15178321c771d11d77e66fe3c7731d61cfd9f5fa))
* **vanilla:** inherit options ([55162e0](https://github.com/Akryum/histoire/commit/55162e0b58b9d1872dce48a6dfd22e4e263c3a20))


### Features

* vanilla js (no-framework) support plugin ([31f1bce](https://github.com/Akryum/histoire/commit/31f1bce779609778a7ca91982240f7645dc9284f))



## [0.9.1](https://github.com/Akryum/histoire/compare/v0.9.0...v0.9.1) (2022-08-02)


### Bug Fixes

* **build:** force external = [] to rollup options, fix [#214](https://github.com/Akryum/histoire/issues/214) ([45f7ba5](https://github.com/Akryum/histoire/commit/45f7ba51309e47b699be645ee1ec8fc1a8b70ea9))
* **build:** force lib:false, fix [#219](https://github.com/Akryum/histoire/issues/219) ([6cca1e1](https://github.com/Akryum/histoire/commit/6cca1e1da0953888fed592ef518e574f11932b0a))
* **grid:** remove prevent modifier, fix [#221](https://github.com/Akryum/histoire/issues/221) ([8ca882b](https://github.com/Akryum/histoire/commit/8ca882b58a7c368df8ecd15f7b034e1f24de29bf))
* resize story responsive preview ([#181](https://github.com/Akryum/histoire/issues/181)) ([0999c54](https://github.com/Akryum/histoire/commit/0999c549b78334523dea59166a26f1fa19e4371c))
* resolve plugin correctly on windows ([#218](https://github.com/Akryum/histoire/issues/218)) ([3544713](https://github.com/Akryum/histoire/commit/3544713704872abc17d1ecac3f5d4be50f7515fe))
* update floating-vue, fix [#206](https://github.com/Akryum/histoire/issues/206) ([d3b0061](https://github.com/Akryum/histoire/commit/d3b0061a5e736bdf9084a09aff3b1ae95ec58b8e))
* **vue2:** HMR adding new variants not updating grid layout ([d8a8b55](https://github.com/Akryum/histoire/commit/d8a8b55bdc1db4773a2464244e9ceb3b90ffe4fd))


### Features

* add `process.env.HISTOIRE = 'true'` in cli bin to help adding conditions in vite.config.js ([94339d9](https://github.com/Akryum/histoire/commit/94339d902bb8807a55117428e06aba342bf92445))



# [0.9.0](https://github.com/Akryum/histoire/compare/v0.8.4...v0.9.0) (2022-07-30)


### Bug Fixes

* **controls:** design tokens slots not working ([297f62f](https://github.com/Akryum/histoire/commit/297f62fb65fa104dfc5a4cc08f99fa4225a4fb88))
* floating-vue not bundled ([3b77a87](https://github.com/Akryum/histoire/commit/3b77a87c67e1279bfaffe7a7cbce59f16c9d8ac9))
* replace __VUE_OPTIONS_API__ in bluded vue ([4f77909](https://github.com/Akryum/histoire/commit/4f77909e5d473db7be2c16cb58399114e1226858))
* revert non-enumerable internal state props ([645509f](https://github.com/Akryum/histoire/commit/645509f5af9152d2bf927aed756ecdaee65bc0ed))
* **vue2:** codegen: skip slots key starting with _ ([47ae607](https://github.com/Akryum/histoire/commit/47ae6076a3eb01ac277382d1c3b3e60f8b90f76a))
* **vue2:** missing moveSlotContent ([38d1f97](https://github.com/Akryum/histoire/commit/38d1f9796fd2b4d4f44057e10b4e47d149aa44cd))


### Features

* cleaner histoire package, moved client to `@histoire/app` ([0b788a3](https://github.com/Akryum/histoire/commit/0b788a323f59912283e2c735bb8139a814659e4d))
* support plugins ([3357c46](https://github.com/Akryum/histoire/commit/3357c46892466144e0d163b120ee4842822dbcb8))
* Vue 2.7 support ([e54694a](https://github.com/Akryum/histoire/commit/e54694ae00b178bf046661252037baf1c9b8b05a))

### Migrate from v0.8

Install the vue3 plugin:

```shell
pnpm i -D @histoire/plugin-vue
# OR
npm i -D @histoire/plugin-vue
# OR
yarn add -D @histoire/plugin-vue
```

Create or update your histoire config file (`histoire.config.js` or `histoire.config.ts`):

```ts
import { defineConfig } from 'histoire'
import { HstVue } from '@histoire/plugin-vue' // New

export default defineConfig({
  plugins: [
    HstVue(), // New
  ],
})
```

Update imports:

- `import { defineSetupVue3 } from 'histoire'` => `import { defineSetupVue3 } from '@histoire/plugin-vue'`
- `/// <reference types="histoire/vue" />` => `/// <reference types="@histoire/plugin-vue/components" />`


## [0.8.4](https://github.com/Akryum/histoire/compare/v0.8.3...v0.8.4) (2022-07-22)


### Bug Fixes

* Added questionmark to possibly undefined userViteConfig ([#196](https://github.com/Akryum/histoire/issues/196)) ([64e306a](https://github.com/Akryum/histoire/commit/64e306a67149195821c7720cd88343bbdf33e1c9))
* show empty state faster ([8289eb8](https://github.com/Akryum/histoire/commit/8289eb86a3d13b3d84c10032c149df0894c2a900))


### Features

* dim 'Docs' tab if no docs available ([81871a8](https://github.com/Akryum/histoire/commit/81871a8a63d26b25b97d9d088479817511802f63))
* dim 'Events' tab if empty ([be697e4](https://github.com/Akryum/histoire/commit/be697e421725a87b4c5ced5ba28c10c2cdd8d028))



## [0.8.3](https://github.com/Akryum/histoire/compare/v0.8.2...v0.8.3) (2022-07-22)


### Bug Fixes

* mark auto prop internal state as non-enumerable ([20678c8](https://github.com/Akryum/histoire/commit/20678c8d6d93b3be1c21d952a65c96d62bc0c4d8))
* too much recursion with circular data ([df81aac](https://github.com/Akryum/histoire/commit/df81aac8eff0b1935ab0ec01bf7f60183872aa7d))
* **vue3:** state sync hang ([7c399fd](https://github.com/Akryum/histoire/commit/7c399fd6f23b806c85b2750a8796a297da9994f2))



## [0.8.2](https://github.com/Akryum/histoire/compare/v0.8.1...v0.8.2) (2022-07-21)


### Bug Fixes

* **config:** disable vite internal config file loading ([8ca4362](https://github.com/Akryum/histoire/commit/8ca4362ce1ee8ed6832b09928b29404f0d168adb))
* **config:** merge function `vite` ([f52c05c](https://github.com/Akryum/histoire/commit/f52c05cf97eddf121e72e617ba2c6c766c937282))
* **config:** remove vite:legacy, fix [#156](https://github.com/Akryum/histoire/issues/156) ([f057330](https://github.com/Akryum/histoire/commit/f05733069b36491685301d84aa9740ba9c223ac7))
* **HstSelect:** allow any type of value ([1e198a8](https://github.com/Akryum/histoire/commit/1e198a80d8c873008d8bee169bdabac84c15ad0e))
* pin shiki version on cdn ([8f69bbf](https://github.com/Akryum/histoire/commit/8f69bbfe0874fd0739e5809ae67b725f0d6b66fe))
* **vue3:** codegen: remove undefined props ([b0dc96d](https://github.com/Akryum/histoire/commit/b0dc96da5e9b9bbeacbef1b4a9073f016104a4e7))
* **vue3:** falsy auto props overrides not applied, fix [#164](https://github.com/Akryum/histoire/issues/164) ([0a53656](https://github.com/Akryum/histoire/commit/0a53656b74c6e76da1b6c37e62ab3322e943d24c))
* **vue3:** global components not resolved, fix [#158](https://github.com/Akryum/histoire/issues/158) ([855103b](https://github.com/Akryum/histoire/commit/855103b70bcbc96b0a2ad23b8ac7c347e11f7160))
* **vue3:** script setup refs not synced, fix [#190](https://github.com/Akryum/histoire/issues/190) ([780967d](https://github.com/Akryum/histoire/commit/780967df22b0107e52c930ae916bc2806fcc0fe2))
* **vue3:** shared auto props ([dbcf87b](https://github.com/Akryum/histoire/commit/dbcf87b3ddad82fca04e7991b3afe0bd6243ce58))
* **vue3:** toRawDeep emptying duplicate objects/arrays, fix [#183](https://github.com/Akryum/histoire/issues/183) ([bba7711](https://github.com/Akryum/histoire/commit/bba7711360fd8b2286405f5ce8fdb586925253f2))



## [0.8.1](https://github.com/Akryum/histoire/compare/v0.8.0...v0.8.1) (2022-07-20)


### Bug Fixes

* **server:** set content-type on html during dev ([d805861](https://github.com/Akryum/histoire/commit/d80586142cfb112aa97f88f40cd9208422818157))
* shiki not found ([6a71d64](https://github.com/Akryum/histoire/commit/6a71d6400959a879cb00cc3efccd14d5cf69dba0))



# [0.8.0](https://github.com/Akryum/histoire/compare/v0.7.9...v0.8.0) (2022-07-19)


### Bug Fixes

* add min and max attrs to the input ([#173](https://github.com/Akryum/histoire/issues/173)) ([cc5ead5](https://github.com/Akryum/histoire/commit/cc5ead5679ad4c8c139e6b6053d811f92ce25821))
* auto props value override not working after vendor bundling ([a663735](https://github.com/Akryum/histoire/commit/a663735312f6c9fb26c1c7901322fde914cffe56))
* skip app setups while collecting ([5fff544](https://github.com/Akryum/histoire/commit/5fff54427f0b445fda22ee6fa34160c40cf49f11))
* **vue3:** detect type of shorthand prop def, fix [#155](https://github.com/Akryum/histoire/issues/155) ([cc8e06a](https://github.com/Akryum/histoire/commit/cc8e06a947dc347f5d8e7163d5e984afd1cec01e))
* **vue3:** hot reload not triggered ([c747458](https://github.com/Akryum/histoire/commit/c747458c648936bb52348bd418a5a0799f15b2ef))


### Features

*  autoPropsDisabled, fix [#177](https://github.com/Akryum/histoire/issues/177) ([22d5a10](https://github.com/Akryum/histoire/commit/22d5a10a5d04103b3e65b29bd2ca6515353cf176))
* bundle dependencies (vue, etc.), closes [#87](https://github.com/Akryum/histoire/issues/87) ([c019c9d](https://github.com/Akryum/histoire/commit/c019c9d8d26c606cb0ac84c275da679572ccfd5c))



## [0.7.9](https://github.com/Akryum/histoire/compare/v0.7.8...v0.7.9) (2022-07-06)


### Bug Fixes

* stringify functions in `toRawDeep` ([#152](https://github.com/Akryum/histoire/issues/152)) ([30077c0](https://github.com/Akryum/histoire/commit/30077c0b20ee23ef97462acba2776cd4c467296f))


### Features

* added radio controls ([#153](https://github.com/Akryum/histoire/issues/153)) ([bef7bc2](https://github.com/Akryum/histoire/commit/bef7bc2679eff830cf49fc34cade9c633a7c0248))



## [0.7.8](https://github.com/Akryum/histoire/compare/v0.7.7...v0.7.8) (2022-06-22)


### Bug Fixes

* **build:** force no externalize, fix [#137](https://github.com/Akryum/histoire/issues/137) ([a760adf](https://github.com/Akryum/histoire/commit/a760adf3a1997852bbb35b88e1aae4609401fb2e))
* **collect:** autostub components in child vnodes, fix [#138](https://github.com/Akryum/histoire/issues/138) ([5f6d29b](https://github.com/Akryum/histoire/commit/5f6d29bf02967030d303b4d7cefada67050d02e5))
* prevent vite from restarting two times when changing vite config ([f00143c](https://github.com/Akryum/histoire/commit/f00143cc28b091307a17aba763dfd73de3503521))
* **ts:** global component types, fix [#146](https://github.com/Akryum/histoire/issues/146) ([fbec6bf](https://github.com/Akryum/histoire/commit/fbec6bff57d2a20fbae8b32a72e7a1db456a8a59))
* **vue3:** components not skipped for implicit state, causing clone error ([86e580f](https://github.com/Akryum/histoire/commit/86e580f31343ce02808eb8e6a6f3fa5f2707dc36))
* **vue3:** double sandbox mounting, fix [#144](https://github.com/Akryum/histoire/issues/144) ([a788feb](https://github.com/Akryum/histoire/commit/a788feb90fda395fcc062ff6fd5eaed1142a3068))
* **vue3:** improve sandbox mounting logic ([f851658](https://github.com/Akryum/histoire/commit/f85165889cbf728e73dd5302a1e305a58205acff))
* **vue3:** state sync breaking after loading story 2nd time, fix [#128](https://github.com/Akryum/histoire/issues/128) ([58ecf07](https://github.com/Akryum/histoire/commit/58ecf0713628b818af2643f8c9f19c95aec75ee3))


### Features

* **vue3:** scan for auto props in child vnodes, fix [#145](https://github.com/Akryum/histoire/issues/145) ([c39f6a3](https://github.com/Akryum/histoire/commit/c39f6a3fb66de1e79e380f8829a96b8fcdfb7d5b))



## [0.7.7](https://github.com/Akryum/histoire/compare/v0.7.6...v0.7.7) (2022-06-20)


### Bug Fixes

* disable vite lib mode by default, fix [#137](https://github.com/Akryum/histoire/issues/137) ([2fb86a2](https://github.com/Akryum/histoire/commit/2fb86a248902246eb7d1a1255d3281439c4ad105))
* use __sandbox.html instead of __sandbox, fix [#141](https://github.com/Akryum/histoire/issues/141) ([#142](https://github.com/Akryum/histoire/issues/142)) ([3e4466e](https://github.com/Akryum/histoire/commit/3e4466e28a3991ce64071071dcf93528d123fc3b))


### Features

* routerMode, fix [#143](https://github.com/Akryum/histoire/issues/143) ([1e337e3](https://github.com/Akryum/histoire/commit/1e337e36bbb7c92f5ad5a08867cb1951cd2218d0))



## [0.7.6](https://github.com/Akryum/histoire/compare/v0.7.5...v0.7.6) (2022-06-09)


### Bug Fixes

* force dedupe vue, fix [#132](https://github.com/Akryum/histoire/issues/132) ([937f07f](https://github.com/Akryum/histoire/commit/937f07fe9610e179890b0451bc14d4269d588beb))
* toRawDeep checking seen on primitives, fix [#131](https://github.com/Akryum/histoire/issues/131) ([c02ea99](https://github.com/Akryum/histoire/commit/c02ea99a421d45498444f6f42d73c81072cfda1b))



## [0.7.5](https://github.com/Akryum/histoire/compare/v0.7.4...v0.7.5) (2022-06-09)


### Bug Fixes

* vite deps optimization error, fix [#133](https://github.com/Akryum/histoire/issues/133) ([e9b1ee5](https://github.com/Akryum/histoire/commit/e9b1ee5438a8bc10a2e3a3218cbaf60c20788e5c))



## [0.7.4](https://github.com/Akryum/histoire/compare/v0.7.3...v0.7.4) (2022-06-08)


### Bug Fixes

* **mapping:** reuse existing objects, fix [#128](https://github.com/Akryum/histoire/issues/128) ([81ebe39](https://github.com/Akryum/histoire/commit/81ebe396940497481d995357279d47062b9d9b7d))
* mock CSS.supports when collecting, fix [#122](https://github.com/Akryum/histoire/issues/122) ([8a7d16f](https://github.com/Akryum/histoire/commit/8a7d16faaf48fa089e15f2dcc0fb5f507919eddf))
* Symbol can't be cloned ([eba5122](https://github.com/Akryum/histoire/commit/eba512211b064e2213ed890a95908fd7afe8c01e))
* **vue3:** collect: inline vuetify packages ([8958ac5](https://github.com/Akryum/histoire/commit/8958ac58b72105fbf576e333feb044e137da64d7))



## [0.7.3](https://github.com/Akryum/histoire/compare/v0.7.2...v0.7.3) (2022-06-06)


### Bug Fixes

* recursive object analysis (fix [#118](https://github.com/Akryum/histoire/issues/118)) ([#119](https://github.com/Akryum/histoire/issues/119)) ([88ecbbf](https://github.com/Akryum/histoire/commit/88ecbbf790832711307b9a0604337e11105cfae0))


### Features

* add slider control, [#30](https://github.com/Akryum/histoire/issues/30) ([#117](https://github.com/Akryum/histoire/issues/117)) ([e7024e2](https://github.com/Akryum/histoire/commit/e7024e20d6b918b25cd05aa23251f6414c6cb96c))



## [0.7.2](https://github.com/Akryum/histoire/compare/v0.7.1...v0.7.2) (2022-06-05)


### Bug Fixes

* **a11y:** make font-size follow user brower settings ([#115](https://github.com/Akryum/histoire/issues/115)) ([e525332](https://github.com/Akryum/histoire/commit/e525332cdbb0c35065c77034410bcc0fe91aafb7))



## [0.7.1](https://github.com/Akryum/histoire/compare/v0.7.0...v0.7.1) (2022-06-05)


### Bug Fixes

* **nuxt:** add additional sections of nuxt vite config ([#109](https://github.com/Akryum/histoire/issues/109)) ([e31f543](https://github.com/Akryum/histoire/commit/e31f543c3f583290f70d34f91195267b129aefa6)), closes [#107](https://github.com/Akryum/histoire/issues/107)
* **plugin:** removeStory not working, fix [#110](https://github.com/Akryum/histoire/issues/110) ([b7c9171](https://github.com/Akryum/histoire/commit/b7c9171b87b4485e9bac818d78196843dd1670f1))
* tailwind tokens Story not invalidated in the cache ([5032945](https://github.com/Akryum/histoire/commit/503294559c82594d4874421a4a276a5c6a6c897d))
* **vue3:** stub RouterLink, fix [#107](https://github.com/Akryum/histoire/issues/107) ([95e3f73](https://github.com/Akryum/histoire/commit/95e3f73a7fa4683ae2d68afc59bd305a2746881a))
* **vue3:** auto stub components on node Story ([8c27265](https://github.com/Akryum/histoire/commit/8c27265a42b0de4c5ecca988091c6a2c9d6a3268))
* **vue3:** check if vnodes is an array ([3a49ffa](https://github.com/Akryum/histoire/commit/3a49ffa50533f12ae389343c56c93ff3f1214c1d))


### Features

* add viteNodeTransformMode config option, fix [#108](https://github.com/Akryum/histoire/issues/108) ([#111](https://github.com/Akryum/histoire/issues/111)) ([5c0d279](https://github.com/Akryum/histoire/commit/5c0d279f2b32845269b075fef3e49b421035e1bf))



# [0.7.0](https://github.com/Akryum/histoire/compare/v0.6.6...v0.7.0) (2022-06-03)


### Features

* **vue3:** defineExpose is no longer needed ([ad6e6b9](https://github.com/Akryum/histoire/commit/ad6e6b99229fc04f288d9c956e6e626bfe059d52))



## [0.6.6](https://github.com/Akryum/histoire/compare/v0.6.5...v0.6.6) (2022-06-03)


### Bug Fixes

* handle undefined viteNodeInlineDeps ([1425599](https://github.com/Akryum/histoire/commit/1425599a1706d1e613256710774ea2cd8cd4b2ea))
* inline @vue/devtools-api in vite-node, fix [#99](https://github.com/Akryum/histoire/issues/99) ([8c83692](https://github.com/Akryum/histoire/commit/8c83692ba604b69590f69c24abfb5abc62cad099))


### Features

* **config:** viteNodeInlineDeps ([0ad6f33](https://github.com/Akryum/histoire/commit/0ad6f3357160eb091bf097048c5ada5c4c4192d8))



## [0.6.5](https://github.com/Akryum/histoire/compare/v0.6.4...v0.6.5) (2022-06-03)


### Bug Fixes

* mobile select variant select not working ([cd37575](https://github.com/Akryum/histoire/commit/cd375752f9df2c3694a6898a50cf28133b53e0b7))



## [0.6.4](https://github.com/Akryum/histoire/compare/v0.6.3...v0.6.4) (2022-06-03)


### Bug Fixes

* remove unused imports, fix [#104](https://github.com/Akryum/histoire/issues/104) ([a82628d](https://github.com/Akryum/histoire/commit/a82628d86006dc47f2ce942460e40e252852541d))



## [0.6.3](https://github.com/Akryum/histoire/compare/v0.6.2...v0.6.3) (2022-06-03)


### Bug Fixes

* prop override when no props are passed from the template ([bcfd8ff](https://github.com/Akryum/histoire/commit/bcfd8ff53b76f705dd6e842f6045784b58a640a2))



## [0.6.2](https://github.com/Akryum/histoire/compare/v0.6.1...v0.6.2) (2022-06-03)


### Bug Fixes

* Failed to load /virtual:$histoire-generated-global-setup-resolved ([e147acd](https://github.com/Akryum/histoire/commit/e147acd55555ecf230785fa7d1ed46a36b4fb766))
* leaking histoire styling in sandbox, fix [#101](https://github.com/Akryum/histoire/issues/101) ([c068a5d](https://github.com/Akryum/histoire/commit/c068a5d542806dec45eee2b594a68b2108442a82))
* prop overriding not working in built version ([5323b70](https://github.com/Akryum/histoire/commit/5323b70354ce45038f3101d1ae13bb9d437e175a))
* setupFile not found, fix [#102](https://github.com/Akryum/histoire/issues/102) ([66c70f0](https://github.com/Akryum/histoire/commit/66c70f05086bc4c5a86ac13b1b907d99012d7de9))


### Features

* **nuxt:** support CSS + retrieve PostCSS config, fix [#100](https://github.com/Akryum/histoire/issues/100) ([10e4927](https://github.com/Akryum/histoire/commit/10e492704ff0ad5ed57e81de8f10628837b4a1e9))
* **plugin:** allow `export setupVue3` in setupCode ([9cc651f](https://github.com/Akryum/histoire/commit/9cc651f6304ddc2104219794b4366460ac76aa5a))



## [0.6.1](https://github.com/Akryum/histoire/compare/v0.6.0...v0.6.1) (2022-06-02)


### Bug Fixes

* **build:** don't include histoire/dist/bundlded in vendor chunk ([ee1a8f3](https://github.com/Akryum/histoire/commit/ee1a8f3dea4795cbe630d5dfd1e06153b2305391))



# [0.6.0](https://github.com/Akryum/histoire/compare/v0.5.4...v0.6.0) (2022-06-02)


### Bug Fixes

* build with undefined base ([53ca34e](https://github.com/Akryum/histoire/commit/53ca34e7e3cdd67eeeb529984a3522b08e6a9acc))


### Features

* **auto prop:** add * on modified props ([a3210ca](https://github.com/Akryum/histoire/commit/a3210cad9c37f723883afa3f399b9913153390b7))
* nuxt plugin, fix [#84](https://github.com/Akryum/histoire/issues/84) ([#97](https://github.com/Akryum/histoire/issues/97)) ([4c7880b](https://github.com/Akryum/histoire/commit/4c7880b93876d58692b02d4a3453ac834db19390))
* **plugin:** allow adding new vite plugins ([19279ee](https://github.com/Akryum/histoire/commit/19279eed8d24f6683e8f912e99e92be773ce00c3))



## [0.5.4](https://github.com/Akryum/histoire/compare/v0.5.3...v0.5.4) (2022-05-31)


### Bug Fixes

* reduce flash of content when initial loading is shown ([a796e1b](https://github.com/Akryum/histoire/commit/a796e1bb7bbcde712fea8c9399d828387e2202c5))
* use vite mode = 'development' to prevent production optimizations ([bf0fc7e](https://github.com/Akryum/histoire/commit/bf0fc7ea2f38b99a9a04ebb6da580348f42557ef))



## [0.5.3](https://github.com/Akryum/histoire/compare/v0.5.2...v0.5.3) (2022-05-31)


### Bug Fixes

* type imports ([0c135ca](https://github.com/Akryum/histoire/commit/0c135ca8019199aa881187c3816ce76c575b5977))



## [0.5.2](https://github.com/Akryum/histoire/compare/v0.5.1...v0.5.2) (2022-05-31)


### Bug Fixes

* typo in types import ([47004e1](https://github.com/Akryum/histoire/commit/47004e19a454741518aa59272f1be50dde883c55))



## [0.5.1](https://github.com/Akryum/histoire/compare/v0.5.0...v0.5.1) (2022-05-31)


### Features

* register global components types, fix [#94](https://github.com/Akryum/histoire/issues/94) ([56971fb](https://github.com/Akryum/histoire/commit/56971fb0b95151099781e626cd95be4071a04696))



# [0.5.0](https://github.com/Akryum/histoire/compare/v0.4.6...v0.5.0) (2022-05-30)


### Bug Fixes

* **serialize js:** 1 object in array ([d2abaad](https://github.com/Akryum/histoire/commit/d2abaadcfc1357199ab889bc6f39b619e9dd4042))
* **state preset:** clone when applying ([479da6d](https://github.com/Akryum/histoire/commit/479da6dea3bc35ae293e38fa99cbf3104d6a63f8))
* **vue3:** filter out auto components without props ([75640e0](https://github.com/Akryum/histoire/commit/75640e07a80dd7dfc5351135cc9a4c4650381e31))


### Features

* initial loading screen ([ae9fa7a](https://github.com/Akryum/histoire/commit/ae9fa7a303286487033c16b6fbb418a7996a1bdd))
* opaque loading bg ([6bb379e](https://github.com/Akryum/histoire/commit/6bb379e22d6afd442925b1049fcd4ed04ed9af50))
* **vue3:** auto props, fix [#31](https://github.com/Akryum/histoire/issues/31) ([144f320](https://github.com/Akryum/histoire/commit/144f320676847fad1429ce3efe251aec75108d5c))


### Performance Improvements

* better max thread count logic ([6b565de](https://github.com/Akryum/histoire/commit/6b565de2ca65ca0c8fd4535c8a8a58af09182a50))
* collection was not done in parallel ([4a0c22a](https://github.com/Akryum/histoire/commit/4a0c22a860a8ff65acb34c5f1764a8840efa1728))



## [0.4.6](https://github.com/Akryum/histoire/compare/v0.4.5...v0.4.6) (2022-05-11)


### Features

* Add presets (fix [#53](https://github.com/Akryum/histoire/issues/53)) ([#88](https://github.com/Akryum/histoire/issues/88)) ([71ba456](https://github.com/Akryum/histoire/commit/71ba456a7000fa19e10fd327ccba5a96de5ea82c))



## [0.4.5](https://github.com/Akryum/histoire/compare/v0.4.4...v0.4.5) (2022-05-09)


### Bug Fixes

* chunk not found errors on first dev ([b06eab4](https://github.com/Akryum/histoire/commit/b06eab4b45227666b9e18cc1103e65a110bb23ef))
* HMR on variant props not working ([3b4eaf5](https://github.com/Akryum/histoire/commit/3b4eaf5f41f88efd3ff00e0153862f69080ee4e5))
* preserve import.meta in bundled client ([3c0dbea](https://github.com/Akryum/histoire/commit/3c0dbeadf91b472b414b169756138c595b8d6d2a))


### Features

* less unnecessary scanning ([60f565c](https://github.com/Akryum/histoire/commit/60f565cb9c9fd6f8d341ae968c900e08d3bca4be))
* update vite-node ([475c97e](https://github.com/Akryum/histoire/commit/475c97e1ab7fa509a539d27f33c1553e8e0282fa))



## [0.4.4](https://github.com/Akryum/histoire/compare/v0.4.3...v0.4.4) (2022-05-09)


### Bug Fixes

* resolveComponent can only be used in render() or setup() ([70f44c3](https://github.com/Akryum/histoire/commit/70f44c3c0503a9390dc95be2bfc576c0b64a2aab))



## [0.4.3](https://github.com/Akryum/histoire/compare/v0.4.2...v0.4.3) (2022-05-09)


### Bug Fixes

* **config:** replace arrays by default instead of merging ([95c29dd](https://github.com/Akryum/histoire/commit/95c29dd3772ac529455f6c820331600cb2b6be00))
* mark all vue packages as external ([4d31997](https://github.com/Akryum/histoire/commit/4d31997c8e16dba7059ee2079f85d9399f465991))



## [0.4.2](https://github.com/Akryum/histoire/compare/v0.4.1...v0.4.2) (2022-05-09)


### Bug Fixes

* revert vue back to peer dep ([737fa16](https://github.com/Akryum/histoire/commit/737fa16fe599a7d3d00472773fa5c53d4213fd97))



## [0.4.1](https://github.com/Akryum/histoire/compare/v0.4.0...v0.4.1) (2022-05-09)


### Bug Fixes

* missing @types/markdown-it peer dep ([549e5bf](https://github.com/Akryum/histoire/commit/549e5bf857bc1888b975a7e80a802aa3eab593dd))



# [0.4.0](https://github.com/Akryum/histoire/compare/v0.3.3...v0.4.0) (2022-05-09)


### Bug Fixes

* remove import to @vue/runtime-core ([e8e81c9](https://github.com/Akryum/histoire/commit/e8e81c923f6103faf084f52a415a02e0e47afb17))
* sandbox style included in main app ([bce793d](https://github.com/Akryum/histoire/commit/bce793dea3336901fe46305c2798227b585a48bf))
* single layout no iframe  => couldn't scroll ([6afdd25](https://github.com/Akryum/histoire/commit/6afdd2578f0a6c7295d1aefd576788c951d95743))
* slot optimization in overflow menu ([0b11e00](https://github.com/Akryum/histoire/commit/0b11e0034735c666b969c35ce6a57019a868ed62))


### Features

* full text search in markdown docs, fix [#70](https://github.com/Akryum/histoire/issues/70) ([d6e23ce](https://github.com/Akryum/histoire/commit/d6e23ce34b8d15fa68221a29a4865d5cd76087a8))
* initial work to pre-bundle the client ([#87](https://github.com/Akryum/histoire/issues/87)) ([9e8cba9](https://github.com/Akryum/histoire/commit/9e8cba94f9bc1b18ff5c14b551279c5f9242bda7))
* remove mandatory vue3 vite plugin ([fde0929](https://github.com/Akryum/histoire/commit/fde09295a15fadf0d88b2aff24b361724e8a8ae9))
* **tailwind:** disable iframe ([08401bd](https://github.com/Akryum/histoire/commit/08401bd8c88146f09a973c993d4f28b29621e4e6))



## [0.3.3](https://github.com/Akryum/histoire/compare/v0.3.2...v0.3.3) (2022-05-08)


### Bug Fixes

* don't optimize histoire/client, fix [#79](https://github.com/Akryum/histoire/issues/79) ([ea22d1b](https://github.com/Akryum/histoire/commit/ea22d1bb14b36c35df6802e111d0546744b0e414))
* **search:** duplicate keys ([d94c778](https://github.com/Akryum/histoire/commit/d94c77897e3e088fbf8dd329bc9407e1e4db8e08))
* **search:** remove no result animation ([649490e](https://github.com/Akryum/histoire/commit/649490e488cfb176ef72a3d7e109cd949496c425))


### Features

* **search:** greatly reduce index download size ([305e560](https://github.com/Akryum/histoire/commit/305e560ad247ba745e4545d23030dc0eea814b63))



## [0.3.2](https://github.com/Akryum/histoire/compare/v0.3.1...v0.3.2) (2022-05-06)


### Features

* Add iframe parameter for single layout (fix [#80](https://github.com/Akryum/histoire/issues/80)) ([#81](https://github.com/Akryum/histoire/issues/81)) ([7f2d4b4](https://github.com/Akryum/histoire/commit/7f2d4b4641dfa59031503e4d5c5c807fcad40362))
* select control ([#78](https://github.com/Akryum/histoire/issues/78)) ([c9668db](https://github.com/Akryum/histoire/commit/c9668dba7180e6b251824ed7629e5d6f8cd8a6de))
* shared controls, fix [#75](https://github.com/Akryum/histoire/issues/75) ([a2488cf](https://github.com/Akryum/histoire/commit/a2488cfa1f35aac6fdc18b3330c57d8450f5e25a))
* tabs overflow menu, fix [#73](https://github.com/Akryum/histoire/issues/73) ([d42f438](https://github.com/Akryum/histoire/commit/d42f438c11711146405fc0a3a4ff8be7f2f7bdd6))
* **Variant:** setupApp prop ([0190cb0](https://github.com/Akryum/histoire/commit/0190cb071e56bc3a2b09585efb196e273bd16873))



## [0.3.1](https://github.com/Akryum/histoire/compare/v0.3.0...v0.3.1) (2022-05-02)


### Bug Fixes

* Trigger setupVue3 in worker (fix [#76](https://github.com/Akryum/histoire/issues/76)) ([#77](https://github.com/Akryum/histoire/issues/77)) ([323e535](https://github.com/Akryum/histoire/commit/323e535877c63c588a14630c54693578be49b1bb))



# [0.3.0](https://github.com/Akryum/histoire/compare/v0.2.5...v0.3.0) (2022-05-02)

### Migrating from v0.2

- The default dist folder is now `.histoire/dist` from `histoire-dist`
  -> If you didn't customize it: either takes this into account or add `outDir: 'histoire-dist'` to your config.

- The setup function export for Vue 3 has been changed from `default` to `setupVue3` and the type handler has been renamed from `defineVue3StorySetup` to `defineSetupVue3`

Before:

```ts
import { defineVue3StorySetup } from 'histoire/client'

export default defineVue3StorySetup(({ app }) => {
  app.provide('demo', 42)
})
```

After:

```ts
import { defineSetupVue3 } from 'histoire/client'

export const setupVue3 = defineSetupVue3(({ app }) => {
  app.provide('demo', 42)
})
```

### Bug Fixes

* add names to apps ([28f3448](https://github.com/Akryum/histoire/commit/28f3448f844ee81503be45d74695201643cc74b9))
* build preload links ([ebcf1d3](https://github.com/Akryum/histoire/commit/ebcf1d3c55f25f07e164f3d13d8c8774e2e8ea2f))
* **build:** disable minify to preserve function/variable names ([db84feb](https://github.com/Akryum/histoire/commit/db84feb00378faa97a9c2a3dcc68edd8d52d9d3c))
* collect story loader not clearing vite cache ([a6bbc53](https://github.com/Akryum/histoire/commit/a6bbc538588fe32e07c297c6f404ecc6da4cf2a6))
* controls css missing component style ([921073a](https://github.com/Akryum/histoire/commit/921073aedc59d061aac31d3f3b32f5c19166d735))
* **dev:** favicon respects base ([439f5fb](https://github.com/Akryum/histoire/commit/439f5fbf529d9084adf7c2852ea4cb04799e64d0))
* **docs:** dark: hr ([351e4dd](https://github.com/Akryum/histoire/commit/351e4ddfa1ee3c02bbc512245ccc8b3121a093aa))
* folder issue when selecting nested story ([e24357a](https://github.com/Akryum/histoire/commit/e24357ae15d9f61bd7957e460e2152a64079d966))
* grid, use manual CSS var ([a3accb0](https://github.com/Akryum/histoire/commit/a3accb006829ccbf263c3be4b1edbb5928a09de6))
* handle viteConfig.base, fix [#69](https://github.com/Akryum/histoire/issues/69) ([959d06c](https://github.com/Akryum/histoire/commit/959d06c3758dd286b473133cf80c243d3634dc38))
* init host variant state ([a752bcc](https://github.com/Akryum/histoire/commit/a752bcc58d0a3c65ada0d64803a991c2f1aa70de))
* renamed api ([da5e34a](https://github.com/Akryum/histoire/commit/da5e34af938de43310f96548beb764f63c8afa50))
* **search:** loading ux ([9348009](https://github.com/Akryum/histoire/commit/9348009d13823ce8f96f38bb9dff23cb70f361a2))
* **search:** new search didn't include story title for variants ([95943d5](https://github.com/Akryum/histoire/commit/95943d5949b09859116823c3df3614a078c30b16))
* split controls dist style in two ([4c248ec](https://github.com/Akryum/histoire/commit/4c248ecff1a9a3e1e9a20ca0f07d1646102c424b))
* **Story:** docsOnly shouldn't display variant number ([4fe00e6](https://github.com/Akryum/histoire/commit/4fe00e6b4cce40bf17ac45daf31c15998906fb65))
* **tailwind:** dark: better drop shadow design ([3993802](https://github.com/Akryum/histoire/commit/3993802b5e09abf5984688cdd3b842022d1cb3bd))
* **vue:** Anonymous components ([a81fef6](https://github.com/Akryum/histoire/commit/a81fef6222f017cfba7e94f3f16a0bfe806d122e))
* **vue:** codegen append text with no leading space to previous line ([f0f4816](https://github.com/Akryum/histoire/commit/f0f4816aa234d3df6d8a56b5746389f6985b59e4))
* **vue:** codegen cleanup `$setup.` more ([b234c9e](https://github.com/Akryum/histoire/commit/b234c9e8e1894518fc14f8ba5427886e56e5e691))
* **vue:** codegen content on new line if at least one attribute ([9c89037](https://github.com/Akryum/histoire/commit/9c8903775b2f48dc226129171179ab8f1f09ec70))
* **vue:** codegen: improved event listeners ([fee85a0](https://github.com/Akryum/histoire/commit/fee85a0981101b035823a7b916db3e79caa20922))
* **vue:** codegen: only put content on same line if it's text ([ca13bc5](https://github.com/Akryum/histoire/commit/ca13bc549c714ca6e02a13a6358269513596c0aa))
* **vue:** godegen custom directives ([be1b287](https://github.com/Akryum/histoire/commit/be1b2877d9214ae6a235fb927d6a1465c3c5faa1))


### Features

* Add events (fix [#32](https://github.com/Akryum/histoire/issues/32)) ([#72](https://github.com/Akryum/histoire/issues/72)) ([60bd8ae](https://github.com/Akryum/histoire/commit/60bd8ae2b50ae71218d9e425d4c48d8bacba46b6))
* Add opengraph and metadata to documentation ([#71](https://github.com/Akryum/histoire/issues/71)) ([4ba4e76](https://github.com/Akryum/histoire/commit/4ba4e76ffacc1884571b71b13c32c380a654bba0))
* basic plugin api and tailwind builtin plugin ([2a76d9d](https://github.com/Akryum/histoire/commit/2a76d9da4178f5bcc16955578f1783823e61e898))
* basic screenshot plugin, related [#34](https://github.com/Akryum/histoire/issues/34) ([aed2219](https://github.com/Akryum/histoire/commit/aed2219dc538678b0d21565e2cb526532b0b3a84))
* **config:** default output is now `.histoire/dist` ([ee4c399](https://github.com/Akryum/histoire/commit/ee4c3996a1cc76cb8c8847027fad70d6d103d32a))
* export plugin api ([a8fe26d](https://github.com/Akryum/histoire/commit/a8fe26dd48b3456da5fb14809a6a7ebd78fa045d))
* implicit `state` ([48037d5](https://github.com/Akryum/histoire/commit/48037d5cd63c1282aa845ccfad37a4ed995b4ab4))
* improved source code pane ([7111b5d](https://github.com/Akryum/histoire/commit/7111b5d9ec4c1b5d1708024b1c727ef4f482cfb5))
* percy plugin ([c31ccb8](https://github.com/Akryum/histoire/commit/c31ccb802d8e91864be9aec32abae829e9a67d70))
* **plugin:** onBuildEnd ([bd85b18](https://github.com/Akryum/histoire/commit/bd85b186daff8ed766e46f0797edd514fe7fe3fa))
* **search:** more performant and fuzzy ([02707af](https://github.com/Akryum/histoire/commit/02707af4f3a88ce2021169ad046e620357ac57a3))
* **Story:** docsOnly ([a18ccb1](https://github.com/Akryum/histoire/commit/a18ccb1e9c8511ab239adc6c246cedd42b080ea1))
* **Story:** id prop ([4cb6edc](https://github.com/Akryum/histoire/commit/4cb6edc219a0b98312f417aeda0af930a5c42dc2))
* support all state props + options API ([1e1b1fc](https://github.com/Akryum/histoire/commit/1e1b1fc78f4e087b11f765b94e284252f69ea8c4))
* **vue:** codegen handles void elements ([9b324ea](https://github.com/Akryum/histoire/commit/9b324ea349129603c13388e280a70546cc68d78e))
* **vue:** improved codegen ([9021605](https://github.com/Akryum/histoire/commit/9021605a272571b661a3a7ce882264f7b31f11ca))


### Performance Improvements

* faster design tokens initial render ([c18d457](https://github.com/Akryum/histoire/commit/c18d4573b1c9a509190eab564504d811ba059645))



## [0.2.5](https://github.com/Akryum/histoire/compare/v0.2.4...v0.2.5) (2022-04-20)


### Bug Fixes

* **HstColorShades:** handle long names ([03974ea](https://github.com/Akryum/histoire/commit/03974eaba315c905aa265e8e8fcf7a8f19710826))
* remove outline on dropdowns ([67cb60d](https://github.com/Akryum/histoire/commit/67cb60d7df02dc7d3ebdd037dad43590f8a6a051))
* **vue3:** codegen: convert " to ' in function props ([0a7b0ae](https://github.com/Akryum/histoire/commit/0a7b0aefe1ca43ede9879506fcc27d9cfb45d062))


### Features

* HstTokenList + HstTokenGrid ([f1db6d1](https://github.com/Akryum/histoire/commit/f1db6d16d33029e8cec50419c09bcb6e4d396cb4))
* Story title is now optional ([e2e3921](https://github.com/Akryum/histoire/commit/e2e3921bc35c3e530351c92052ce97419883d050))
* **tree:** groups ([aec7673](https://github.com/Akryum/histoire/commit/aec7673f5e934a62eece93cd6eea974353d6a6f5))



## [0.2.4](https://github.com/Akryum/histoire/compare/v0.2.3...v0.2.4) (2022-04-19)


### Bug Fixes

* Lock link color with tailwind class (fix [#66](https://github.com/Akryum/histoire/issues/66)) ([#67](https://github.com/Akryum/histoire/issues/67)) ([ef2ceea](https://github.com/Akryum/histoire/commit/ef2ceea1015ed59cac942997140a801bb45da35f))
* **search:** performance issues, fix [#68](https://github.com/Akryum/histoire/issues/68) ([62232e7](https://github.com/Akryum/histoire/commit/62232e7b0266224dcf371948eb1f7b18d7625af5))



## [0.2.3](https://github.com/Akryum/histoire/compare/v0.2.2...v0.2.3) (2022-04-10)


### Bug Fixes

* missing vite html transforms during dev ([d77c42c](https://github.com/Akryum/histoire/commit/d77c42c71f07d6e60c7eaeedbd4ece5a80ecf700))
* preview bg not working ([e7d4134](https://github.com/Akryum/histoire/commit/e7d41346f4ebbd7809dfc5f7f7c9276b876d34d5))
* preview settings not updated ([5691f48](https://github.com/Akryum/histoire/commit/5691f48e40dc114623e95b5a4e8494f9a72138ed))
* remove unnecessary gap between header and story list ([b319bb5](https://github.com/Akryum/histoire/commit/b319bb5a28d64c78ff9df4837d00122dcec6520d))
* **story:** inherit props to variants ([23fa903](https://github.com/Akryum/histoire/commit/23fa903ce2920ef8e26ee7714a1c4d86966db8ba))
* **vue3:** codegen function as prop value ([5ec9955](https://github.com/Akryum/histoire/commit/5ec9955a0ed78b443f57a6f9f5e25cb6e9c82341))


### Features

* HstColorShades ([cc5be5e](https://github.com/Akryum/histoire/commit/cc5be5eb2de542d03c26e9671396c4e4f8cc851a))
* HstCopyIcon ([3ff66ae](https://github.com/Akryum/histoire/commit/3ff66ae6ac061cb8fbf4420d6e3a62056a6b1c8f))
* icon style improvements ([d7afeee](https://github.com/Akryum/histoire/commit/d7afeee72f5f9e0c1b55905120bdec814cb2fb92))
* Preview snap (fix [#54](https://github.com/Akryum/histoire/issues/54)) ([#65](https://github.com/Akryum/histoire/issues/65)) ([c53cc5c](https://github.com/Akryum/histoire/commit/c53cc5cb41ec34b9b948b4a80a5d23975ceb821c))
* **story:** reponsiveDisabled ([44ebf15](https://github.com/Akryum/histoire/commit/44ebf15d2381217ebce02ad1292ec95c7c69fc30))
* ugprade deps ([71948e3](https://github.com/Akryum/histoire/commit/71948e38d1ae87a4c0bbedf17d5d34f5a511ed8f))
* **vue3:** codegen v-for support ([e1c5d0e](https://github.com/Akryum/histoire/commit/e1c5d0edf79b3362911a5c0a6aee45bef128db5d))



## [0.2.2](https://github.com/Akryum/histoire/compare/v0.2.1...v0.2.2) (2022-04-04)


### Bug Fixes

* app logo horizontal align ([24f510b](https://github.com/Akryum/histoire/commit/24f510bb0372d5944854c6006f50038fe1c0ab38))
* app logo vertical align ([76e2890](https://github.com/Akryum/histoire/commit/76e289078405ddcc21c23e785e84c891db507c2d))
* improved vnode handling in <Story> ([fd1e6f1](https://github.com/Akryum/histoire/commit/fd1e6f16c3ab566e80bc03509d39702ee6d43e24))
* rem issue ([7854104](https://github.com/Akryum/histoire/commit/7854104c50abe388d74db0a8c88d1ec3004f6114))


### Features

* Add documentation (fix [#44](https://github.com/Akryum/histoire/issues/44)) ([#60](https://github.com/Akryum/histoire/issues/60)) ([a1a3b3a](https://github.com/Akryum/histoire/commit/a1a3b3a00476888d5d365a2872907817e4afa34c))
* **grid:** auto scroll to selected variant ([60bf849](https://github.com/Akryum/histoire/commit/60bf849d494f79be3089dee7d07278ac6f690adf))
* **grid:** select variant on click or keyup inside ([17e9204](https://github.com/Akryum/histoire/commit/17e92048f6a95ef2816fcdd43b9b9bdf2ef0ab36))
* optimize big grids ([488bda0](https://github.com/Akryum/histoire/commit/488bda0a6878058c246ad4859fd86d983018b7b9))


### Performance Improvements

* grid layout ([218f856](https://github.com/Akryum/histoire/commit/218f8564cda736582dc5384be2711101fa2bee9d))



## [0.2.1](https://github.com/Akryum/histoire/compare/v0.2.0...v0.2.1) (2022-03-22)


### Features

* Handle files and folders title conflict (fix [#57](https://github.com/Akryum/histoire/issues/57)) ([#58](https://github.com/Akryum/histoire/issues/58)) ([4d21425](https://github.com/Akryum/histoire/commit/4d21425c9e45438467db1fa268c52cc2fff6cd68))
* Open in new tab (fix [#52](https://github.com/Akryum/histoire/issues/52)) ([#59](https://github.com/Akryum/histoire/issues/59)) ([93a5095](https://github.com/Akryum/histoire/commit/93a5095357b7ea2884f7281731dc63b83df5f6f7))



# [0.2.0](https://github.com/Akryum/histoire/compare/v0.1.5...v0.2.0) (2022-03-20)


### Bug Fixes

* improve controls border colors ([e76c1f6](https://github.com/Akryum/histoire/commit/e76c1f635ed6ace2f7f08c344dbbcb146c4f70df))
* move server-side story exec to worker, closes [#56](https://github.com/Akryum/histoire/issues/56) ([d0a2cc9](https://github.com/Akryum/histoire/commit/d0a2cc9705d4c7ac4d3a64f8a061efd6545666ae))
* **search:** initial focus ([3a19f8b](https://github.com/Akryum/histoire/commit/3a19f8bb6a04ce108fc7de5c6de8cc0eec24d4bf))


### Features

* **cli:** preview command ([d82e852](https://github.com/Akryum/histoire/commit/d82e852813612eac54b647ef9aebe400cbe78fd7))
* Controls refacto + add number and textarea (fix [#30](https://github.com/Akryum/histoire/issues/30)) ([#55](https://github.com/Akryum/histoire/issues/55)) ([96fd481](https://github.com/Akryum/histoire/commit/96fd481352629f5189ca168e6c2194cf5182eb8c))
* improved text controls ([613d6ac](https://github.com/Akryum/histoire/commit/613d6ac81c76d0557b06e41093a6c9ec2d81402d))
* upgrade vite-node ([deb1776](https://github.com/Akryum/histoire/commit/deb1776c7b39251ab5972766dd203c8ff4c65d6c))



## [0.1.5](https://github.com/Akryum/histoire/compare/v0.1.4...v0.1.5) (2022-03-17)


### Features

* add tree state saving (fix [#22](https://github.com/Akryum/histoire/issues/22)) ([#51](https://github.com/Akryum/histoire/issues/51)) ([96d1071](https://github.com/Akryum/histoire/commit/96d1071bfb11daa80375d2a655df26c2ad064208))



## [0.1.4](https://github.com/Akryum/histoire/compare/v0.1.3...v0.1.4) (2022-03-17)


### Bug Fixes

* **mobile:** bigger hit targets in select lists ([9af124a](https://github.com/Akryum/histoire/commit/9af124a760769dd7f19267e4d8dbbcfb3d4d7e81))


### Features

* add responsive design (fix [#33](https://github.com/Akryum/histoire/issues/33)) ([#47](https://github.com/Akryum/histoire/issues/47)) ([17ff259](https://github.com/Akryum/histoire/commit/17ff259aa88614b8500f0611547ffd8d18a55f0c))
* support resizing with touch ([1cbc1ae](https://github.com/Akryum/histoire/commit/1cbc1ae0f0d18acc34c183f27e6dfd968e060f1d))
* update hatched pattern ([#49](https://github.com/Akryum/histoire/issues/49)) ([4cf9a50](https://github.com/Akryum/histoire/commit/4cf9a5026ec181ddc750b82bd8094f5616670f6e))



## [0.1.3](https://github.com/Akryum/histoire/compare/v0.1.2...v0.1.3) (2022-03-16)


### Bug Fixes

* responsive view settings update ([4e4bfe4](https://github.com/Akryum/histoire/commit/4e4bfe4a191a77c2aad007eab278dd8087e1de93))
* **responsive:** resizing while rotated ([9e53d83](https://github.com/Akryum/histoire/commit/9e53d834acc15063501406f122164dab949ef137))
* storage glitch (upgrade vueuse) ([8f99248](https://github.com/Akryum/histoire/commit/8f99248b776471793b9fe5b9a6b2eba9c5879801))



## [0.1.2](https://github.com/Akryum/histoire/compare/v0.1.1...v0.1.2) (2022-03-16)


### Bug Fixes

* **build:** default vite chunks not correct ([b05a35a](https://github.com/Akryum/histoire/commit/b05a35a13cd6ca374d93971841e9952e43b6563e))
* remove unnecessary peer dep ([7a4c333](https://github.com/Akryum/histoire/commit/7a4c333091064c203f64244f1749ae67d6c88aae))



## [0.1.1](https://github.com/Akryum/histoire/compare/v0.1.0...v0.1.1) (2022-03-16)


### Bug Fixes

* build errors with pnpm, closes [#42](https://github.com/Akryum/histoire/issues/42) ([67103d8](https://github.com/Akryum/histoire/commit/67103d8a9e71f2dbad4760d18f7b0b483e17bcb9))



# [0.1.0](https://github.com/Akryum/histoire/compare/v0.0.5...v0.1.0) (2022-03-16)


### Bug Fixes

* default storyIgnored ([e2af9de](https://github.com/Akryum/histoire/commit/e2af9de5ce51cd65dfd1ac8ca238b82d05076ff0))
* deps on @vue/runtime-core ([756a446](https://github.com/Akryum/histoire/commit/756a446d71f234438facc7f0adc9cdb821c94a1d))
* vite errors ([6ff6861](https://github.com/Akryum/histoire/commit/6ff6861ee0d954931d7d778ddebce0ceeac51d95))



## [0.0.5](https://github.com/Akryum/histoire/compare/v0.0.4...v0.0.5) (2022-03-15)


### Features

* **build:** optimize scripts loading ([65ee5e5](https://github.com/Akryum/histoire/commit/65ee5e5e8130cf50ba8f605efb6c76269acf9659))



## [0.0.4](https://github.com/Akryum/histoire/compare/v0.0.3...v0.0.4) (2022-03-15)


### Bug Fixes

* **build:** not handling custom blocks ([2f60fd8](https://github.com/Akryum/histoire/commit/2f60fd897b457c1c90b03afb263334845c2bd594))
* checkbox size ([59ea8df](https://github.com/Akryum/histoire/commit/59ea8df7ed71708982ec2c10883a1d35c6d09307))
* **codegen:** dynamicProps can be null ([eaeb919](https://github.com/Akryum/histoire/commit/eaeb9193a998346aeaa6a9bfbbae2b21a1f35b55))
* controls component not found warnings on server ([b16d7ad](https://github.com/Akryum/histoire/commit/b16d7ad173f4040d2440d52981237bf6e9bc99bd))
* controls components name ([dab555a](https://github.com/Akryum/histoire/commit/dab555aee306d5605368af53404fb94ccc651682))
* **controls:** book dark text color ([419cb1b](https://github.com/Akryum/histoire/commit/419cb1ba5a03d9ffa975952bd6d87e45db5e5f9f))
* display loading while variant is not ready ([6488c6b](https://github.com/Akryum/histoire/commit/6488c6b345434ce98e9891a24b614601b39a9072))
* **docs:** support dark mode ([cba01f1](https://github.com/Akryum/histoire/commit/cba01f177f5335fd8fcc3cd5ea16136351cb083c))
* improved ready state ([1bb0d3f](https://github.com/Akryum/histoire/commit/1bb0d3fc9baae7460e5599cd086941d31abce7e8))
* infinite sync loop ([59512a6](https://github.com/Akryum/histoire/commit/59512a655e937489b28814f2f8808f7ec8274756))
* selected item colors ([c99eea0](https://github.com/Akryum/histoire/commit/c99eea0100a934b63e19eba3b6afc968267dfe76))
* simpler css bind ([a9c8122](https://github.com/Akryum/histoire/commit/a9c8122459c79ed50ef7cc657773b2e169b1bb23))
* state with nested objects ([e9108df](https://github.com/Akryum/histoire/commit/e9108df0c14dff0b6205392ef057491fe06ad69e))
* unwanted scroll on Firefox ([7f6f898](https://github.com/Akryum/histoire/commit/7f6f8983d01e33f9907755bd46afb917bd919647))


### Features

* auto scroll list item into view ([3e11dda](https://github.com/Akryum/histoire/commit/3e11ddaa9c0cc521099ba09392c76a4e300a8462))
* **build:** result logs ([0648d58](https://github.com/Akryum/histoire/commit/0648d581dc4b6429299a9811b886d55a5785ca92))
* **codegen:** improved v-model ([ce40e8e](https://github.com/Akryum/histoire/commit/ce40e8e0ac770e38d6fa83b436f7fb3148abaa6d))
* **config:** vite as function to mutate config ([d39ca90](https://github.com/Akryum/histoire/commit/d39ca90599a51e07db36fe9d91301ebe518ce00b))
* initial builtin controls package, [#30](https://github.com/Akryum/histoire/issues/30) ([eb47193](https://github.com/Akryum/histoire/commit/eb47193b8157ae8ded81ee175312e5099047269a))
* logoHref ([d6ef6f2](https://github.com/Akryum/histoire/commit/d6ef6f274c482c54670e98d9502ad29c9f91047a))
* new responsive view with height ([5f49d67](https://github.com/Akryum/histoire/commit/5f49d671884d20ae5bf11e1bbff14c622b044b98))
* optional <Variant>, closes [#38](https://github.com/Akryum/histoire/issues/38) ([1c3af6c](https://github.com/Akryum/histoire/commit/1c3af6ca50e99d414da9f2ab353842c892c3fbe4))
* preview background + checkerboard ([23f2808](https://github.com/Akryum/histoire/commit/23f2808f435258efe128270558a420f097dc047b))
* preview dark mode class + transparent bg ([56a5ec3](https://github.com/Akryum/histoire/commit/56a5ec3aed11bdccb9bcf90b43a15a20abd0df39))
* **search:** improve auto scroll ([29c20fe](https://github.com/Akryum/histoire/commit/29c20fecc650b75d264d493ed8a8cbbea869d925))
* story markdown docs ([403e0b7](https://github.com/Akryum/histoire/commit/403e0b768629d0a4392e0b7462264a3aa9496a10))
* variant.ready ([efd56b3](https://github.com/Akryum/histoire/commit/efd56b3e9f5ff6670c142f0e8ee99fca4f3c2e19))



## [0.0.3](https://github.com/Akryum/histoire/compare/v0.0.2...v0.0.3) (2022-02-23)


### Bug Fixes

* responsive selected dark style ([771bdfb](https://github.com/Akryum/histoire/commit/771bdfbba5fdd7e7486d3fe000f2ac81eab86f20))
* restore last selected variant on stories HMR ([bf25e84](https://github.com/Akryum/histoire/commit/bf25e84d521af7e6bd6874e1868949be10c01d02))
* search dark style ([d598906](https://github.com/Akryum/histoire/commit/d59890657e81cb096619455001104d6ace6b9bf0))


### Features

* **config:** vite config override, closes [#25](https://github.com/Akryum/histoire/issues/25) ([8dcc6e7](https://github.com/Akryum/histoire/commit/8dcc6e7de0a4c81975e9d59c8262743e18277678))
* responsive presets, closes [#37](https://github.com/Akryum/histoire/issues/37) ([a27f8cf](https://github.com/Akryum/histoire/commit/a27f8cfd4b4c84c117989cf2e354fcbd9ebdffb2))
* restart on config change, closes [#28](https://github.com/Akryum/histoire/issues/28) ([ae7d47c](https://github.com/Akryum/histoire/commit/ae7d47cea3bf566bf3439f9fd2ea175166c9fb7f))



## [0.0.2](https://github.com/Akryum/histoire/compare/v0.0.1...v0.0.2) (2022-02-22)


### Features

* Add missing gray shades (fix [#35](https://github.com/Akryum/histoire/issues/35)) ([#39](https://github.com/Akryum/histoire/issues/39)) ([389eb18](https://github.com/Akryum/histoire/commit/389eb18d78fc996edad0a7b13720e8c993daa9f9))
* Auto expand parent folders of selected story (fix [#29](https://github.com/Akryum/histoire/issues/29)) ([#36](https://github.com/Akryum/histoire/issues/36)) ([09727f4](https://github.com/Akryum/histoire/commit/09727f437ae0cf703b03397033c46c5487f100c3))



## [0.0.1](https://github.com/Akryum/histoire/compare/105b9433214bb343a6c251bac4af0758d4d2bd47...v0.0.1) (2022-02-18)


### Bug Fixes

* **a11y:** improve tree a11y ([476e448](https://github.com/Akryum/histoire/commit/476e448e6b400a39b34063c67a165fadd1e9d01d))
* active link color ([3fecd68](https://github.com/Akryum/histoire/commit/3fecd68f6cfa90a2a3501b6efa5dd848e508a29a))
* Add absolude import using pathe ([#3](https://github.com/Akryum/histoire/issues/3)) ([2ed7d42](https://github.com/Akryum/histoire/commit/2ed7d4210b364c94b76846d991bf013e6a8c6c0f))
* add fille to built components to infer tag name ([a1ace24](https://github.com/Akryum/histoire/commit/a1ace24fc530848dbb4fe9dc81a8757b5392112e))
* allow both config file + vite config ([c275413](https://github.com/Akryum/histoire/commit/c2754131f068372cdd618232bb12ca276e7e2f3b))
* better default responsive width ([fbda1c5](https://github.com/Akryum/histoire/commit/fbda1c533042edff923e60913892395050953973))
* **build:** support custom logos ([7c7eec6](https://github.com/Akryum/histoire/commit/7c7eec6ddff74615b3956dbc4f37d7e97365571f))
* center responsive dragger ([cc0154f](https://github.com/Akryum/histoire/commit/cc0154f869efb57e6ccc21ae356b2c5481afe192))
* codegen ([db89569](https://github.com/Akryum/histoire/commit/db895696bf1333824b40f4a6b5e9aabbeeb02f27))
* console log override first arg can be a non-string ([2126965](https://github.com/Akryum/histoire/commit/2126965e4c0daec976007a2df926f5da37e92421))
* dark mode fixes ([73a80e8](https://github.com/Akryum/histoire/commit/73a80e86d368a7eb2ff1304b50c2eb7c8833a000))
* disable text select for a and button ([f107c9c](https://github.com/Akryum/histoire/commit/f107c9c7a5cf09a199ca0fdb8afd062f68832f1a))
* disable text selection in folder item ([3057a8d](https://github.com/Akryum/histoire/commit/3057a8d4c9f51462660f32b5225df63cd4d8d325))
* grid variant item text not selectable ([3a96827](https://github.com/Akryum/histoire/commit/3a96827ed1895deafa32e4fa7efb2393d821b8d1))
* import path ([7abc630](https://github.com/Akryum/histoire/commit/7abc630c7af2ffd38423459177d7b7c7e975a663))
* include default tailwind colors ([15261d6](https://github.com/Akryum/histoire/commit/15261d675d8f051ac1c35c4bf92bf43595f30ee5))
* init state sometimes not being taken into account ([fb9c775](https://github.com/Akryum/histoire/commit/fb9c775491c19d2ad0f46ab8197b861fcd9ce28c))
* input style ([563daf6](https://github.com/Akryum/histoire/commit/563daf6933c73f80f339db4d3295b90b85beacc5))
* Leaking absolute path (fix [#4](https://github.com/Akryum/histoire/issues/4)) ([#11](https://github.com/Akryum/histoire/issues/11)) ([204e06b](https://github.com/Akryum/histoire/commit/204e06b59891ebd7ec5ba10f722eda54e6a0f486))
* list items shrinking ([9cee043](https://github.com/Akryum/histoire/commit/9cee0436b4dbe3771094304a25ac078a63551a93))
* min responsive width ([b00e50d](https://github.com/Akryum/histoire/commit/b00e50da1fcff0c0ecb5d99d0b96679aa7e9dbf3))
* null error ([40f1582](https://github.com/Akryum/histoire/commit/40f158222127404a36c88072b530c9add749304d))
* reset keys on window blur ([112519f](https://github.com/Akryum/histoire/commit/112519f6b0a29e940c50d0b17ddfbf61d29f64d7))
* respect vite root + no duplicate vue plugin ([ec2001c](https://github.com/Akryum/histoire/commit/ec2001c3b52287b158bdcd096e108c24b7081fd3))
* router used before declaration ([20b4c56](https://github.com/Akryum/histoire/commit/20b4c56a5629ea5751d5c5591b62f413289f1a18))
* **search:** prevent default keyboard shortcut ([55db756](https://github.com/Akryum/histoire/commit/55db75614abc56f1b0996a16b441642cf3e6e600))
* source code textarea overflowing ([13a8d0b](https://github.com/Akryum/histoire/commit/13a8d0bde4efba9a3a0abdd9605b16efed808a47))
* story item right padding ([0005160](https://github.com/Akryum/histoire/commit/0005160f5a789f88d09521f969991357c79246ed))
* story list overflow ([2f338d2](https://github.com/Akryum/histoire/commit/2f338d274d0210549c19815be9ccf64282620b50))
* use JSON.stringify for dynamic prop ([036654b](https://github.com/Akryum/histoire/commit/036654b0056872559e21376898290be00c59986e))
* wrong serialize js indent size ([3096e90](https://github.com/Akryum/histoire/commit/3096e9097470da4b9efe55973f01f7edb8ea991b))


### Features

* Add dark mode (fix [#2](https://github.com/Akryum/histoire/issues/2)) ([#12](https://github.com/Akryum/histoire/issues/12)) ([b6535b1](https://github.com/Akryum/histoire/commit/b6535b10d4461e5e1f3aeb1e2686f411fff273d9))
* Add story tree UI (fix [#16](https://github.com/Akryum/histoire/issues/16)) ([#19](https://github.com/Akryum/histoire/issues/19)) ([9881810](https://github.com/Akryum/histoire/commit/98818106db6bbe217d91923ebf238ea56f97005d))
* Add vite config ([#18](https://github.com/Akryum/histoire/issues/18)) ([#23](https://github.com/Akryum/histoire/issues/23)) ([8a088e2](https://github.com/Akryum/histoire/commit/8a088e24de39def843e3ed526f399e90a060455e))
* Auto select single variant (fix [#10](https://github.com/Akryum/histoire/issues/10)) ([#26](https://github.com/Akryum/histoire/issues/26)) ([dba8176](https://github.com/Akryum/histoire/commit/dba8176d4dfd869d58dc6e11958680279ca980d7))
* BaseListItemLinkg + improved style ([af395e9](https://github.com/Akryum/histoire/commit/af395e9e32e3d544238aaf27077ae1227582cf0e))
* basic search ([5d8cc76](https://github.com/Akryum/histoire/commit/5d8cc76032ca70228a937ae2e790451347b4cd6c))
* basic vue3 source code ([debf73e](https://github.com/Akryum/histoire/commit/debf73ed17d4584d8137d58307606d1583d7f91f))
* build command ([9f99909](https://github.com/Akryum/histoire/commit/9f99909e9d8c9779fcb7f570b0c9dd224be0ef49))
* collect stories/variants node-side instead of client-side ([2876a9a](https://github.com/Akryum/histoire/commit/2876a9a69dab1baf396987ac1a7530d5d7784070))
* config file, closes [#17](https://github.com/Akryum/histoire/issues/17) ([70dde60](https://github.com/Akryum/histoire/commit/70dde60244fc7e21f0be4d220faeb3de7ff06890))
* copy source button ([f928e9a](https://github.com/Akryum/histoire/commit/f928e9af0e1d4dca78dbb88819f6a5f70ec169bc))
* custom story/variant icon colors ([e48bfb0](https://github.com/Akryum/histoire/commit/e48bfb02769124dff7241b1b43609b3fa5485031))
* custom story/variant icons ([02a3121](https://github.com/Akryum/histoire/commit/02a312143a4c36784db25ed420af8f5da7316e39))
* customizable colors ([bdd8f09](https://github.com/Akryum/histoire/commit/bdd8f092c22871706d36f1e30c7a126af385be05))
* default variant title ([fe71046](https://github.com/Akryum/histoire/commit/fe71046c037d6a0b9523e37e9ffa90efcb25177c))
* don't crash on execution error while collecting stories ([b93e2db](https://github.com/Akryum/histoire/commit/b93e2dbd9bc8e699c171a2cf085d0e895f46080c))
* emrald as primary color ([1c4798e](https://github.com/Akryum/histoire/commit/1c4798e755fa5660b79c18f583b2233066ed5921))
* finish basic theme + example ([ee074e0](https://github.com/Akryum/histoire/commit/ee074e0b8ea8141ec4ca52e14d423400061de1ae))
* hatched pattern in responsive view ([f312393](https://github.com/Akryum/histoire/commit/f31239393e4efc27ec0d824c78abbb254a2cd724))
* histoire logo ([e180153](https://github.com/Akryum/histoire/commit/e18015373bc9d9d5eee7048c5f9d90e15ed17ecb))
* icons in variants grid ([0ef0928](https://github.com/Akryum/histoire/commit/0ef092869ed2a09a06fb965bf8d4db2657b45096))
* improved code style ([fabf3ad](https://github.com/Akryum/histoire/commit/fabf3ad3367c2463d07e909c0641e8b32f3176e1))
* improved generated code ([ce320c0](https://github.com/Akryum/histoire/commit/ce320c02d5b3fd9014077f001bc7bd43c4bdc017))
* improved JS serialization and Vue 3 codegen ([5c2e10c](https://github.com/Akryum/histoire/commit/5c2e10c3bfdf6c5127a83df22193f66c37c47d95))
* improved keyboard tooltips ([3a02e6a](https://github.com/Akryum/histoire/commit/3a02e6a692915ffa6c20552b8d518a9b8ab29af0))
* improved search result design ([9a4f199](https://github.com/Akryum/histoire/commit/9a4f19929943bb5543b82c358b36072d32c1a6db))
* improved search with path matching and ranking ([cd0ad9c](https://github.com/Akryum/histoire/commit/cd0ad9c9d80cbf532c61fd256194e3d0a6a84e86))
* keyboard shortcut system + toggle dark tooltip/shortcut ([1ebfeb7](https://github.com/Akryum/histoire/commit/1ebfeb7492217a8813db210ad2b8fe539f1bcabf))
* no controls available fallback ([253f3b9](https://github.com/Akryum/histoire/commit/253f3b99e885d830cf287fdb060844c79db07356))
* page title ([2d84c72](https://github.com/Akryum/histoire/commit/2d84c727e72c26a92022083737029b8d3c14ea7e))
* pixel split responsive view ([c4277de](https://github.com/Akryum/histoire/commit/c4277ded50fb8195a21497bef4ccc608fbd16e1c))
* poc ([105b943](https://github.com/Akryum/histoire/commit/105b9433214bb343a6c251bac4af0758d4d2bd47))
* re-collect stories on page refresh ([3e93f62](https://github.com/Akryum/histoire/commit/3e93f62379aa32b8797622016455ace8cf1c279d))
* remove border below app header ([d934b97](https://github.com/Akryum/histoire/commit/d934b976ab337ba4c72db294aee272bfa9406358))
* reponsive width input ([c303a47](https://github.com/Akryum/histoire/commit/c303a47c850bf8113b0397054219ed4ad4742805))
* reworked colors ([1cf0f76](https://github.com/Akryum/histoire/commit/1cf0f76589ae5a40d68fe43f13beed0ddd63e77e))
* rounded iframe ([2e23b6b](https://github.com/Akryum/histoire/commit/2e23b6b5b9b970b3c19d8684fa79f2b24e93bea7))
* rounded list items ([a6d1152](https://github.com/Akryum/histoire/commit/a6d115242c49106154f707ffd73356484db62350))
* **search:** escape key to close ([5272085](https://github.com/Akryum/histoire/commit/52720850b46a49a1b24097a793242cf068c51e1c))
* **search:** match variant for matched story ([b5ee443](https://github.com/Akryum/histoire/commit/b5ee4437057d09a630308af141a9eb7748d21748))
* setupFile, closes [#24](https://github.com/Akryum/histoire/issues/24) ([397b362](https://github.com/Akryum/histoire/commit/397b3625808eb42887d3b4e65f6ef4e5367d1e6c))
* smaller app header ([8b4784c](https://github.com/Akryum/histoire/commit/8b4784ccddc13dd6aa39a526b9a0a23d07683c81))
* storyIgnored (fix macos issue) ([12efce3](https://github.com/Akryum/histoire/commit/12efce3e9ea8de49d0e2bd20d83c98fd89bff6a5))
* synchornize variant state with iframe ([9d5b969](https://github.com/Akryum/histoire/commit/9d5b969019321993093c457abbbdcbcc6e87caf2))
* syntax highlighting, close [#13](https://github.com/Akryum/histoire/issues/13) ([a2551f6](https://github.com/Akryum/histoire/commit/a2551f6f1b7b511a480f0f20cd17c6bee45a0b64))
* use iframe in single view, closes [#9](https://github.com/Akryum/histoire/issues/9) ([dd65fa7](https://github.com/Akryum/histoire/commit/dd65fa77a696c1c516c09b94e5e4738f8c1f0857))
* use knitwork for js object serialization ([6d8685c](https://github.com/Akryum/histoire/commit/6d8685c67e844cbebf939005720eef9fe766f66f))
* variant hand-written source ([43ed14e](https://github.com/Akryum/histoire/commit/43ed14e66cb37cc9d2dc41d55371b1047bb32d2c))
* variant list item icon ([e74e297](https://github.com/Akryum/histoire/commit/e74e297219a98d8e474713beab1f1c51997c2fd0))
* vite as peer dep ([3461064](https://github.com/Akryum/histoire/commit/3461064a7997c8bb74e2d44b85b5fb720c62098d))
* vue3 codegen: slot props ([c4fb99f](https://github.com/Akryum/histoire/commit/c4fb99f5945856493b5a2c1d5a407736229309f8))
* wip white label customization [#15](https://github.com/Akryum/histoire/issues/15) ([#27](https://github.com/Akryum/histoire/issues/27)) ([0b89dff](https://github.com/Akryum/histoire/commit/0b89dff50410f6e5a89811877b4c90fd61875580))



