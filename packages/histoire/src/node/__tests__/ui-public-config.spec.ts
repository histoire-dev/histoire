import type { Context } from '../context.js'
import { parseSync } from 'vite'
import { describe, expect, it } from 'vitest'
import { resolvedConfig } from '../virtual/resolved-config.js'

describe('workbench public config', () => {
  it('never serializes agent environment secrets into development client modules', () => {
    const ctx = { mode: 'dev', config: { agents: { enabled: true, presets: [{ id: 'test', name: 'Test', command: 'agent', env: { TOKEN: 'private-secret' } }] } } } as Context
    const output = resolvedConfig(ctx)
    expect(output).not.toContain('private-secret')
    expect(output).not.toContain('TOKEN')
    expect(output).toContain('agent')
  })

  it('omits agent launch settings from static client modules', () => {
    const ctx = { mode: 'build', config: { agents: { enabled: true, presets: [{ command: 'private-command' }] }, ui: { frameBudget: 12 } } } as Context
    const output = resolvedConfig(ctx)
    expect(output).not.toContain('private-command')
    expect(output).toContain('"frameBudget":12')
  })

  it.each(['dev', 'build'] as const)('keeps Node plugin objects and Vite options out of %s client modules', (mode) => {
    const ctx = {
      mode,
      config: {
        plugins: [{ name: 'node-only-plugin', privateField: 'plugin-sentinel' }],
        vite: { define: { SECRET: 'vite-sentinel' } },
        ui: { frameBudget: 12 },
      },
    } as unknown as Context
    const output = resolvedConfig(ctx)
    expect(output).not.toContain('plugin-sentinel')
    expect(output.split('\n')[0]).not.toContain('node-only-plugin')
    expect(output).toContain('node-only-plugin')
    expect(output).not.toContain('vite-sentinel')
    expect(output).toContain('"frameBudget":12')
  })
})

it('imports local SVG logos as image URLs without reinterpreting explicit queries', () => {
  const logo = { square: String.raw`C:\users\O'Brien\logo.svg`, light: '@example/assets/logo.svg', dark: './dark.svg?url' }
  const { program, errors } = parseSync('config.js', resolvedConfig({ mode: 'build', config: { theme: { logo } } } as Context))
  expect(errors).toEqual([])
  expect(program.body.filter(node => node.type === 'ImportDeclaration').map(node => node.source.value)).toEqual([
    'C:/users/O\'Brien/logo.svg?url&no-inline',
    '@example/assets/logo.svg?url&no-inline',
    './dark.svg?url',
  ])
})

it('uses remote logos directly without fetching them as JavaScript modules', async () => {
  const logo = { square: 'https://example.org/logo.svg?theme=dark' }
  const code = resolvedConfig({ mode: 'build', config: { theme: { logo } } } as Context)
  expect((await import(`data:text/javascript,${encodeURIComponent(code)}`)).logos).toEqual(logo)
})
