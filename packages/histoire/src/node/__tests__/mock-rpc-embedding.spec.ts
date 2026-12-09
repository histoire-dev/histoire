import fs from 'node:fs'
import { resolve } from 'pathe'
import { describe, expect, it } from 'vitest'
import { MOCK_RPC_CORE, MOCK_RPC_SNIPPET } from '../virtual/mock-rpc-snippet.js'
import { generatePreviewRuntimeSource } from './utils/preview-runtime-source.js'

describe('mock RPC snippet embedding', () => {
  it('never waits on a Vite HMR payload', () => {
    // The deadlock comes back the moment any part of this bridge waits for an
    // HMR payload, and `hot.on` is the shape of such a wait. Sending is fine:
    // outbound HMR messages are never queued.
    expect(MOCK_RPC_CORE).not.toContain('hot.on')
    // The core must also stay `import.meta`-free so it can be evaluated outside
    // a module (that is what makes these tests work).
    expect(MOCK_RPC_CORE).not.toContain('import.meta')
    expect(MOCK_RPC_SNIPPET).toContain(MOCK_RPC_CORE)
    expect(MOCK_RPC_SNIPPET).toContain('createMockRpc(')
  })

  it('is embedded by both generated runtimes, which use the correlated endpoint', () => {
    const previewRuntime = generatePreviewRuntimeSource()
    const browserRuntimeSource = fs.readFileSync(resolve(process.cwd(), 'src/node/virtual/vitest-browser-runtime.ts'), 'utf8')

    // The preview runtime is asserted on its generated output: it must embed
    // this exact snippet, exactly once — a second copy is the drift this
    // shared snippet exists to prevent.
    expect(previewRuntime).toContain(MOCK_RPC_SNIPPET)
    expect(previewRuntime.split('function mockRpc(method, data) {')).toHaveLength(2)
    // eslint-disable-next-line no-template-curly-in-string -- asserting on literal generator source
    expect(browserRuntimeSource).toContain('${MOCK_RPC_SNIPPET}')
    // The drift-prone duplicated implementation must be gone.
    expect(browserRuntimeSource).not.toContain('function mockRpc(method, data) {')
    // Going back to @vitest/mocker's uncorrelated broadcast events would
    // silently reintroduce cross-frame reply mixing.
    expect(previewRuntime).not.toContain('vitest:mocks:')
    expect(browserRuntimeSource).not.toContain('vitest:mocks:')
    // Same for its interceptor, which additionally deadlocks against hot
    // updates because it waits for its acknowledgement on the HMR channel.
    expect(previewRuntime).not.toContain('new ModuleMockerServerInterceptor')
    expect(browserRuntimeSource).not.toContain('new ModuleMockerServerInterceptor')
  })
})
