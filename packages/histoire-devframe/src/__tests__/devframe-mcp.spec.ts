import type { HistoireSession } from '@histoire/sdk'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { expect, it } from 'vitest'
import { attachDevframe } from '../client/attach.js'
import { createMcpEndpoint } from '../node/mcp.js'
import { createDevframeRig, owner, selection, source } from './fixtures/rig.js'

const args = { kind: 'variant', target: selection, expectedOwner: owner }

it('serves paged session events and rejects history from a lost event lifetime', async () => {
  const { bridge, clients } = await createDevframeRig()
  const eventGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['events'] })
  const eventSnapshot = { source, selection, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, events: { items: [{ sequence: 4, timestamp: 4, runtimeId: 'runtime', target: selection, payload: { action: 'clicked' } }], droppedCount: 2 } }
  const observers = new Set<(value: any) => void>()
  const eventSession = { get debug() {
    throw new Error('Unexpected diagnostics instrumentation')
  }, getSnapshot: () => eventSnapshot, subscribe: (listener: (value: any) => void) => {
    observers.add(listener)
    return () => observers.delete(listener)
  }, inspect: {} } as unknown as HistoireSession
  const eventAttachment = await attachDevframe({ session: eventSession, connection: clients[0], grant: eventGrant.token, projectId: 'project', scopes: ['events'] })
  const endpoint = createMcpEndpoint(bridge.broker, request => request.headers.get('authorization') === 'Bearer alice' ? 'alice' : undefined)
  const agent = new Client({ name: 'test-agent', version: '1' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  try {
    await agent.connect(new StreamableHTTPClientTransport(new URL('http://localhost/mcp'), { fetch: (input, init) => endpoint.fetch(new Request(input, init)), requestInit: { headers: { authorization: 'Bearer alice' } } }))
    const eventResult = await agent.callTool({ name: 'histoire_get_session_events', arguments: { attachmentId: eventAttachment.attachment.attachmentId, target: selection, expectedOwner: owner } })
    expect(eventResult.isError).not.toBe(true)
    expect((eventResult.structuredContent as any).items).toEqual([{ sequence: 4, timestamp: 4, runtimeId: 'runtime', target: selection, payload: { action: 'clicked' } }])
    const eventLifetime = (eventResult.structuredContent as any).eventLifetime
    eventSnapshot.events = { items: [5, 6].map(sequence => ({ sequence, timestamp: sequence, runtimeId: 'runtime', target: selection, payload: { action: 'x'.repeat(35_000) } })), droppedCount: 2 }
    for (const observer of observers) observer(eventSnapshot)
    const firstPage = await agent.callTool({ name: 'histoire_get_session_events', arguments: { attachmentId: eventAttachment.attachment.attachmentId, target: selection, expectedOwner: owner, eventLifetime } })
    expect((firstPage.structuredContent as any).items.map((item: any) => item.sequence)).toEqual([5])
    expect((firstPage.structuredContent as any).nextSequence).toBe(5)
    const nextPage = await agent.callTool({ name: 'histoire_get_session_events', arguments: { attachmentId: eventAttachment.attachment.attachmentId, target: selection, expectedOwner: owner, afterSequence: 5, eventLifetime } })
    expect((nextPage.structuredContent as any).items.map((item: any) => item.sequence)).toEqual([6])
    eventSnapshot.events = { items: [], droppedCount: 0 }
    for (const observer of observers) observer(eventSnapshot)
    const stale = await agent.callTool({ name: 'histoire_get_session_events', arguments: { attachmentId: eventAttachment.attachment.attachmentId, target: selection, expectedOwner: owner, afterSequence: 4, eventLifetime } })
    expect(stale.structuredContent).toEqual({ ok: false, error: { code: 'STALE_REVISION', message: 'Event history lifetime unavailable' } })
    const inspection = await agent.callTool({ name: 'histoire_inspect_session', arguments: { attachmentId: eventAttachment.attachment.attachmentId, ...args } })
    expect(inspection.isError).toBe(true)
  }
  finally {
    await agent.close()
    await endpoint.close()
    await eventAttachment.dispose()
  }
  expect(bridge.getStatus().attachments).toBe(0)
})

it('reports session unavailable after the runtime loses its diagnostic observation', async () => {
  const { bridge, clients } = await createDevframeRig()
  let diagnosticStopped = () => {}
  let loseObservation = (_reason: Error) => {}
  const lostObservation = new Promise<void>((_resolve, reject) => {
    loseObservation = reject
  })
  const stoppedObservation = new Promise<void>((resolve) => {
    diagnosticStopped = resolve
  })
  const diagnosticSnapshot = { source, selection, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, events: { items: [], droppedCount: 0 }, inspection: { diagnostics: { available: true } } }
  const diagnosticSession = {
    getSnapshot: () => diagnosticSnapshot,
    subscribe: () => () => {},
    debug: {
      subscribe: () => ({ ready: Promise.resolve(), closed: lostObservation, unsubscribe: async () => { diagnosticStopped() } }),
      getSnapshot: () => ({ items: [{ sequence: 1, timestamp: 1, monotonicTimeMs: 1, kind: 'console', message: 'message', owner }], nextSequence: 1, oldestSequence: 1, droppedCount: 0, gap: false }),
    },
    inspect: {},
  } as unknown as HistoireSession
  const diagnosticGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['diagnostics'] })
  const diagnosticAttachment = await attachDevframe({ session: diagnosticSession, connection: clients[0], grant: diagnosticGrant.token, projectId: 'project', scopes: ['diagnostics'] })
  const diagnosticEndpoint = createMcpEndpoint(bridge.broker, () => 'alice')
  const diagnosticAgent = new Client({ name: 'test-agent', version: '1' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  try {
    await diagnosticAgent.connect(new StreamableHTTPClientTransport(new URL('http://localhost/mcp'), { fetch: (input, init) => diagnosticEndpoint.fetch(new Request(input, init)) }))
    const request = { attachmentId: diagnosticAttachment.attachment.attachmentId, target: selection, expectedOwner: owner }
    const diagnosticResult = await diagnosticAgent.callTool({ name: 'histoire_get_session_diagnostics', arguments: request })
    expect((diagnosticResult.structuredContent as any).items.map((item: any) => item.message)).toEqual(['message'])
    loseObservation(new Error('SOURCE_UNAVAILABLE'))
    await stoppedObservation
    const afterLoss = await diagnosticAgent.callTool({ name: 'histoire_get_session_diagnostics', arguments: request })
    expect(afterLoss.isError).toBe(true)
    expect(afterLoss.structuredContent).toMatchObject({ ok: false, error: { code: 'SESSION_UNAVAILABLE' } })
  }
  finally {
    await diagnosticAgent.close()
    await diagnosticEndpoint.close()
    await diagnosticAttachment.dispose()
  }
  expect(bridge.getStatus().attachments).toBe(0)
})

it('exposes component inspection, accessibility audit and highlight tools over MCP', async () => {
  const { bridge, clients } = await createDevframeRig()
  const base = { mode: 'live', owner, observedAt: '2026-10-28T12:00:00.000Z', durationMs: 1, truncated: false } as const
  const node = { id: 'component', parentId: null, name: 'Widget', framework: 'vue' }
  const highlighted: unknown[] = []
  const componentSession = {
    getSnapshot: () => ({ source, selection, runtime: { status: 'ready', mountId: 'mount', runtimeId: 'runtime' }, inspection: { components: { available: true }, componentDetails: { available: true }, accessibilityAudit: { available: true }, highlight: { available: true }, highlightLease: { available: true }, componentHighlight: { available: true } } }),
    subscribe: () => () => {},
    inspect: {
      components: async () => ({ ...base, inspection: 'components', coverage: 'complete', limitations: [], nodes: [node], omittedCount: 0 }),
      component: async () => ({ ...base, inspection: 'component', coverage: 'complete', limitations: [], node, props: { label: 'draft' }, selectors: [], omittedValues: 0 }),
      highlightLease: async ({ signal: _signal, ...options }: any) => {
        highlighted.push(options)
        return { owner, observedAt: '2026-10-28T12:00:00.000Z', leaseId: 'lease' }
      },
      clearHighlight: async () => ({ owner, observedAt: '2026-10-28T12:00:00.000Z', cleared: true }),
      accessibility: async () => ({ ...base, inspection: 'accessibility', matched: true, engine: 'axe-core', engineVersion: '4.14.0', violations: [], incomplete: [], passesCount: 1, inapplicableCount: 0, droppedCount: 0 }),
    },
  } as unknown as HistoireSession
  const componentGrant = bridge.broker.createGrant({ principal: 'alice', sourceUrl: source.url, scopes: ['components', 'accessibility', 'highlight'] })
  const componentAttachment = await attachDevframe({ session: componentSession, connection: clients[0], grant: componentGrant.token, projectId: 'project', scopes: ['components', 'accessibility', 'highlight'] })
  const componentEndpoint = createMcpEndpoint(bridge.broker, request => request.headers.get('authorization') === 'Bearer alice' ? 'alice' : undefined)
  const componentAgent = new Client({ name: 'test-agent', version: '1' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  try {
    await componentAgent.connect(new StreamableHTTPClientTransport(new URL('http://localhost/mcp'), { fetch: (input, init) => componentEndpoint.fetch(new Request(input, init)), requestInit: { headers: { authorization: 'Bearer alice' } } }))
    expect((await componentAgent.listTools()).tools.map(item => item.name)).toEqual(['histoire_inspect_component', 'histoire_audit_session_accessibility', 'histoire_highlight_element'])
    const request = { attachmentId: componentAttachment.attachment.attachmentId, target: selection, expectedOwner: owner }
    const tree = await componentAgent.callTool({ name: 'histoire_inspect_component', arguments: request })
    expect(tree.structuredContent).toMatchObject({ inspection: 'components', nodes: [{ id: 'component' }] })
    const detail = await componentAgent.callTool({ name: 'histoire_inspect_component', arguments: { ...request, componentId: 'component' } })
    expect(detail.structuredContent).toMatchObject({ inspection: 'component', props: { label: 'draft' } })
    const audit = await componentAgent.callTool({ name: 'histoire_audit_session_accessibility', arguments: request })
    expect(audit.structuredContent).toMatchObject({ inspection: 'accessibility', engine: 'axe-core' })
    const highlight = await componentAgent.callTool({ name: 'histoire_highlight_element', arguments: { ...request, selector: '#target' } })
    expect(highlight.structuredContent).toMatchObject({ owner })
    const componentHighlight = await componentAgent.callTool({ name: 'histoire_highlight_element', arguments: { ...request, componentId: 'component' } })
    expect(componentHighlight.structuredContent).toMatchObject({ owner })
    expect(highlighted).toEqual([{ target: selection, expectedOwner: owner, selector: '#target' }, { target: selection, expectedOwner: owner, componentId: 'component' }])
  }
  finally {
    await componentAgent.close()
    await componentEndpoint.close()
    await componentAttachment.dispose()
  }
})
