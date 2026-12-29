import type {
  BuildEndCallback,
  ChangeViteConfigCallback,
  HistoireConfig,
  ModuleLoader,
  Plugin,
  PluginApiBase,
  PluginApiBuild,
  PluginApiDev,
  PluginApiDevEvent,
  PreviewStoryCallback,
  ServerStory,
} from '@histoire/shared'
import type { Context } from './context.js'
import chokidar from 'chokidar'
import fs from 'fs-extra'
import path from 'pathe'
import pc from 'picocolors'
import { getContextRegistry } from './runtime/registry.js'
import { addStory, notifyStoryChange, notifyStoryListChange, removeStory } from './stories.js'
import { toTempPathSegment } from './util/temp-paths.js'

export class BasePluginApi implements PluginApiBase {
  colors = pc
  path = path
  fs = fs

  constructor(
    protected ctx: Context,
    protected plugin: Plugin,
    public moduleLoader: ModuleLoader,
  ) { }

  /** Resolved project root, independent from the caller's process cwd. */
  get root() {
    return this.ctx.root
  }

  /** Trusted configuration/resource ownership for the captured generation. */
  getContext() {
    return getContextRegistry(this.ctx).pluginContext
  }

  /** Isolated mutable plugin output, unique across operation captures. */
  get pluginTempDir() {
    return path.resolve(getContextRegistry(this.ctx).tempDir, 'plugins', toTempPathSegment(this.plugin.name))
  }

  log(...msg) {
    console.log(this.colors.gray(`[Plugin:${this.plugin.name}]`), ...msg)
  }

  warn(...msg) {
    console.warn(this.colors.yellow(`[Plugin:${this.plugin.name}]`), ...msg)
  }

  error(...msg) {
    console.error(this.colors.red(`[Plugin:${this.plugin.name}]`), ...msg)
  }

  addStoryFile(file: string, options?: { excludeFromTests?: boolean }) {
    if (!this.isActive()) return
    removeStory(this.ctx, file)
    const story = addStory(this.ctx, file)
    if (options?.excludeFromTests) story.excludeFromTests = true
    notifyStoryListChange(this.ctx)
    notifyStoryChange(this.ctx, story)
  }

  /** Removes one owned story without touching another plugin's inventory. */
  removeStoryFile(file: string) {
    if (!this.isActive()) return
    removeStory(this.ctx, file)
    notifyStoryListChange(this.ctx)
    notifyStoryChange(this.ctx)
  }

  /** Captured cleanup and execution ownership jointly fence publication. */
  isActive() {
    const registry = getContextRegistry(this.ctx)
    return !registry.cleanup.isClosing && (registry.execution?.isActive() ?? true)
  }

  getStories(): ServerStory[] {
    return this.ctx.storyFiles.map(f => f.story).filter(Boolean)
  }

  getConfig(): HistoireConfig {
    return this.ctx.config
  }
}

export class DevPluginApi extends BasePluginApi implements PluginApiDev {
  watcher = chokidar
}

export class BuildPluginApi extends BasePluginApi implements PluginApiBuild {
  /** Directory receiving the static book. */
  outputDir: string
  changeViteConfigCallbacks: ChangeViteConfigCallback[] = []

  /**
   * @param ctx Histoire context.
   * @param plugin Plugin owning this API.
   * @param moduleLoader Loader bound to the build collection server.
   * @param outputDir Static book directory; defaults to the configured `outDir`.
   */
  constructor(ctx: Context, plugin: Plugin, moduleLoader: ModuleLoader, outputDir = ctx.config.outDir) {
    super(ctx, plugin, moduleLoader)
    this.outputDir = outputDir
  }

  buildEndCallbacks: BuildEndCallback[] = []
  previewStoryCallbacks: PreviewStoryCallback[] = []

  changeViteConfig(cb: ChangeViteConfigCallback) {
    this.changeViteConfigCallbacks.push(cb)
  }

  onBuildEnd(cb: BuildEndCallback) {
    this.buildEndCallbacks.push(cb)
  }

  onPreviewStory(cb: PreviewStoryCallback) {
    this.previewStoryCallbacks.push(cb)
  }
}

export class DevEventPluginApi extends BasePluginApi implements PluginApiDevEvent {
  constructor(
    ctx: Context,
    plugin: Plugin,
    moduleLoader: ModuleLoader,
    public event: string,
    public payload: any,
  ) {
    super(ctx, plugin, moduleLoader)
  }
}
