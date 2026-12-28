import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'pathe'
import { create } from 'tar'
import { afterEach, expect, it, vi } from 'vitest'
import { disposeAgentManagers, fakeAgentFile, testAgentManager } from './utils/acp.js'
import { configTestProject, disposeConfigProjects } from './utils/config-codemod.js'
import { registryServer, useProjectRegistry } from './utils/marketplace/registry-server.js'

afterEach(async () => {
  await disposeAgentManagers()
  await disposeConfigProjects()
})

it('reuses installed adapters and discovered models across restarts until the package updates', async () => {
  const { root } = await configTestProject()
  const routes = new Map<string, Uint8Array>()
  const packages: Record<string, unknown> = {}
  const server = await registryServer({ routes, packages })
  useProjectRegistry()
  vi.stubEnv('npm_config_registry', server.url)
  vi.stubEnv('npm_config_cache', join(root, 'npm'))
  vi.stubEnv('npm_config_fetch_retries', '0')
  const name = 'histoire-fixture-agent'
  let version = '1.0.0'
  /** Publish the real protocol peer under an exact registry version. */
  async function publish() {
    const manifest = { name, version, bin: { agent: 'agent.mjs' } }
    const folder = join(root, 'package')
    await mkdir(folder, { recursive: true })
    await writeFile(join(folder, 'package.json'), JSON.stringify(manifest))
    await writeFile(join(folder, 'agent.mjs'), `#!/usr/bin/env node\n${await readFile(fakeAgentFile, 'utf8')}`, { mode: 0o755 })
    const file = join(root, 'agent.tgz')
    await create({ cwd: root, gzip: true, file }, ['package'])
    routes.set(`/${version}`, await readFile(file))
    packages[name] = { 'name': name, 'dist-tags': { latest: version }, 'versions': { [version]: { ...manifest, dist: { tarball: `${server.url}/${version}` } } } }
  }
  /** Independent manager sharing only durable caches. */
  const start = () => testAgentManager({
    root,
    dataFile: join(root, 'agents.json'),
    config: { enabled: true, presets: [{ id: 'fake', registryId: 'fake', name: 'Fake', command: 'fake' }] },
    registry: { cacheDir: join(root, 'cache'), fetch: async () => Response.json({ agents: [{ id: 'fake', name: 'Fake', version, distribution: { npx: { package: `${name}@${version}`, args: ['config-options'] } } }] }) },
  })
  try {
    await publish()
    const first = start()
    const choices = await first.configOptions('fake')
    expect(choices.model?.currentValue).toBe('small')
    await first.close()
    const launches = () => readFile(join(root, 'launches.txt'), 'utf8')
    const before = await launches()
    server.requests.length = 0
    const next = start()
    const installations: string[] = []
    next.onUpdate((event) => {
      if (event.type === 'snapshot' && event.value.agents[0].installing) installations.push(event.value.agents[0].id)
    })
    expect(await next.configOptions('fake')).toEqual(choices)
    expect(await launches()).toBe(before)
    expect((await next.prompt({ threadId: 'one', text: 'Hello' })).text).toContain('model=small')
    expect(installations).toEqual([])
    expect(server.requests).toHaveLength(0)
    version = '2.0.0'
    await publish()
    await next.registry(true)
    await next.restart('fake')
    expect(installations).toContain('fake')
    await next.configOptions('fake')
    expect(server.requests.map(request => request.pathname)).toContain('/2.0.0')
  }
  finally { await server.close() }
}, 30000)
