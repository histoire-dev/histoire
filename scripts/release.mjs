import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { release } from '@akryum/sheep'
import { writeOfficialIndex } from './marketplace/generate-official-index.mjs'
import { snapshotOfficialHistory } from './marketplace/snapshot-official-history.mjs'

const { values } = parseArgs({
  options: {
    'dry-run': { type: 'boolean' },
    'tag': { type: 'string' },
    'debug': { type: 'boolean' },
  },
})

/** Run release commands with inherited output and stop on nonzero exit. */
function run(command, args) {
  execFileSync(command, args, { stdio: 'inherit' })
}

/** Return changed release inputs without staging unrelated files. */
function releaseFiles() {
  const allowed = /^(?:package\.json|pnpm-lock\.yaml|CHANGELOG\.md|packages\/[^/]+\/(?:package\.json|marketplace-history\.json)|packages\/histoire\/src\/node\/marketplace\/catalog\/official\.json)$/
  const paths = execFileSync('git', ['diff', '--name-only', '-z', 'HEAD'], { encoding: 'utf8' }).split('\0').filter(Boolean)
  if (paths.some(path => !allowed.test(path))) throw new Error('Unexpected tracked changes during release preparation')
  return paths
}

/** Block until the user presses Enter, so slow checks never leave npm auth/OTP to expire unattended. */
async function waitForEnter(message) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    await rl.question(message)
  }
  finally {
    rl.close()
  }
}

/** Reuse Sheep for interactive versioning and changelog, then validate the exact publish inputs. */
async function main() {
  // Fail fast on lint errors before any version prompt or file mutation.
  run('pnpm', ['run', 'lint', '--quiet'])
  await release({ expectedBranch: 'main', dryRun: true, force: true, debug: values.debug, distTag: values.tag })
  if (process.exitCode) return

  const { version } = JSON.parse(await readFile('package.json', 'utf8'))
  const tag = `v${version}`
  if (execFileSync('git', ['tag', '--list', tag], { encoding: 'utf8' }).trim()) throw new Error(`Release tag already exists: ${tag}`)

  await snapshotOfficialHistory()
  await writeOfficialIndex()
  run('pnpm', ['--filter', 'histoire-example-vue3', 'exec', 'playwright', 'install', 'chromium', '--only-shell'])
  run('pnpm', ['run', 'test'])

  const files = releaseFiles()
  if (values['dry-run']) return

  await waitForEnter(`\nAll checks passed. Press [Enter] to publish ${tag} to npm (Ctrl+C to abort)... `)
  run('pnpm', ['publish', '-r', '--no-git-checks', ...values.tag ? ['--tag', values.tag] : []])
  run('git', ['add', '--', ...files])
  run('git', ['commit', '-m', `chore(release): ${tag}`])
  run('git', ['tag', tag])
  run('git', ['push'])
  run('git', ['push', 'origin', 'tag', tag])
}

await main()
