import type { Context } from '../../context.js'

/**
 * Minimal histoire `Context` for specs that only need plumbing, not a real
 * config. Pass `overrides` for the fields the spec cares about.
 */
export function createTestContext(overrides: Partial<Context> | Record<string, unknown> = {}): Context {
  return {
    root: '/project',
    config: {} as Context['config'],
    resolvedViteConfig: {} as Context['resolvedViteConfig'],
    mode: 'dev',
    storyFiles: [],
    supportPlugins: [],
    markdownFiles: [],
    registeredCommands: [],
    ...overrides,
  } as Context
}
