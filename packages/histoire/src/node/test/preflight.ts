import type { Context } from '../context.js'
import { createRequire } from 'node:module'
import { HistoireSdkError } from '@histoire/protocol'
import { displayCommand, packageCommandArgs } from '@histoire/shared'
import { satisfies } from 'semver'
import { detectPackageManager, readPackage } from '../marketplace/changes/package-manager.js'
import { hasProjectVitest } from '../util/has-vitest.js'
import { tryResolveDependency } from '../util/resolve-package.js'

/** Use Histoire's tested pair when the book has no compatible Vitest. */
const { peerDependencies, devDependencies } = createRequire(import.meta.url)('../../../package.json')

/**
 * Checks that the project (not Histoire) provides the browser test provider
 * packages, and fails with an actionable message instead of a raw
 * ERR_MODULE_NOT_FOUND stack.
 * @param root The project root to resolve from.
 */
export async function ensureBrowserTestDepsInstalled(root: string) {
  const missing = missingBrowserTestDependencies(root)
  if (!missing.length) return

  // Keep the provider aligned with supported project Vitest, including hoisted installs.
  const manifest = tryResolveDependency(root, 'vitest/package.json', { fallback: false })
  const version = manifest && (await readPackage(manifest)).version
  const supported = typeof version === 'string' && satisfies(version, peerDependencies.vitest)
  const target = supported ? version : devDependencies.vitest
  const packages = supported ? [] : [`vitest@${target}`]
  if (!supported || missing.includes('@vitest/browser-playwright')) {
    packages.push(`@vitest/browser-playwright@${target}`)
  }
  if (missing.includes('playwright')) packages.push('playwright')
  const manager = await detectPackageManager(root, 'auto').catch(() => undefined)
  const command = packageCommandArgs(manager ?? { name: 'pnpm', workspaceRoot: false })
  const install = displayCommand([...command, ...packages])
  // Terminal failures retain only the first line. Keep the recovery command visible.
  throw new HistoireSdkError('DEPENDENCY_MISSING', `Install browser test dependencies with ${install}`)
}

/** Ignore Histoire's own dependencies exposed by package manager bin shims. */
export function missingBrowserTestDependencies(root: string): string[] {
  return ['@vitest/browser-playwright', 'playwright'].filter(id => !tryResolveDependency(root, id, { fallback: false }))
}

/**
 * Fails early when the project has no Vitest at all: every Histoire test runs
 * through the project's own Vitest browser mode.
 * @param ctx The histoire context.
 */
export function ensureProjectVitest(ctx: Context) {
  if (!hasProjectVitest(ctx.root)) {
    throw new HistoireSdkError('DEPENDENCY_MISSING', 'Vitest must be installed in the target project to run Histoire browser-mode tests.')
  }
}
