import type { LocalDocsCache } from '../../../../../histoire-app/src/embed/types.js'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { dispatchEmbedCommand } from '../../../../../histoire-app/src/embed/commands.js'
import { createEmbedSourceConnection } from '../../../../../histoire-app/src/embed/source.js'
import { createHistoireSessionWithAdapters, getAcceptedHistoireSessionDescriptor } from '../../../../../histoire-sdk/dist/internal.js'
import { deferred, sourceFixture } from '../../../../../histoire-sdk/src/__tests__/fixtures/session.js'
import { prepareEmbedOutput, writeEmbedDescriptor } from '../../virtual/embed/output.js'
import { createEmbedSource } from '../../virtual/embed/source.js'
import { createEmbedSourceFixture } from '../utils/embed/source.js'

describe('first-party data-only source adapter', () => {
  let fixture: Awaited<ReturnType<typeof createEmbedSourceFixture>>
  beforeEach(async () => {
    fixture = await createEmbedSourceFixture()
  })
  afterEach(() => fixture.close())

  it('does not execute a request whose own concurrent origin refresh observed withdrawal', async () => {
    fixture.context.config.inspection = { enabled: true, allowedOrigins: ['https://host.test:8443'] }
    const prepared = await prepareEmbedOutput(fixture.context, createEmbedSource(fixture.context, fixture.catalog), fixture.root, 'assets/bridge.js')
    await writeEmbedDescriptor(fixture.context, prepared, fixture.root, 'immutable-build')
    const first = deferred<Response>()
    const second = deferred<Response>()
    let policyReads = 0
    const fetcher: typeof fetch = async (input) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith('histoire-embed-origins.json')) {
        policyReads++
        if (policyReads === 1) return new Response('', { status: 404 })
        if (policyReads === 2) return first.promise
        if (policyReads === 3) return second.promise
        return Response.json({ version: 1, allowedOrigins: [] })
      }
      return new Response(await readFile(join(fixture.root, url.pathname.slice('/nested/book/'.length)), 'utf8'))
    }
    const source = await createEmbedSourceConnection({ url: 'https://book.test/nested/book/', fetcher })
    const executed: string[] = []
    const surface = { ready: Promise.resolve(), close() {}, request(_command: unknown, payload: any) {
      executed.push(payload.label)
      return null
    } }
    const request = (label: string) => ({ command: 'inspection.variant', sourceId: source.descriptor.sourceId, epoch: source.descriptor.epoch, revision: source.descriptor.revision, payload: { label } }) as any
    const controller = new AbortController()
    try {
      const denied = dispatchEmbedCommand(source, 'https://host.test:8443', 'https://book.test', request('first'), controller.signal, surface)
      const later = dispatchEmbedCommand(source, 'https://host.test:8443', 'https://book.test', request('second'), controller.signal, surface)
      void later.catch(() => {})
      await expect.poll(() => policyReads).toBe(3)
      first.resolve(Response.json({ version: 1, allowedOrigins: [] }))
      await expect(denied).rejects.toMatchObject({ code: 'CAPABILITY_UNAVAILABLE' })
      expect(executed).toEqual([])
    }
    finally {
      controller.abort()
      second.resolve(Response.json({ version: 1, allowedOrigins: [] }))
      await source.close()
    }
  })

  it('loads descriptor before lazy bodies and replaces baked origins without rebuilding', async () => {
    const prepared = await prepareEmbedOutput(fixture.context, createEmbedSource(fixture.context, fixture.catalog), fixture.root, 'assets/bridge.js')
    await writeEmbedDescriptor(fixture.context, prepared, fixture.root, 'immutable-build')
    const requested: string[] = []
    let override: unknown
    const fetcher: typeof fetch = async (input, init) => {
      const url = new URL(String(input))
      requested.push(url.pathname)
      expect(url.origin).toBe('https://book.test')
      if (url.pathname.endsWith('histoire-embed-origins.json')) {
        expect(init?.cache).toBe('no-store')
        return override === undefined ? new Response('', { status: 404 }) : Response.json(override)
      }
      return new Response(await readFile(join(fixture.root, url.pathname.slice('/nested/book/'.length)), 'utf8'))
    }
    for (const value of [undefined, { version: 1, allowedOrigins: ['https://deployed.test'] }, { version: 1, allowedOrigins: ['*'] }]) {
      override = value
      requested.length = 0
      const connection = await createEmbedSourceConnection({ url: 'https://book.test/nested/book/', fetcher })
      expect(connection.allowedOrigins).toEqual(value === undefined ? ['https://host.test:8443'] : value.allowedOrigins[0] === '*' ? [] : ['https://deployed.test'])
      expect(requested).toEqual(['/nested/book/histoire-embed.json', '/nested/book/histoire-embed-origins.json'])
      const descriptor = connection.descriptor
      const capture = { sessionId: 's', connectionId: connection.id, sourceId: descriptor.sourceId, epoch: descriptor.epoch, revision: descriptor.revision, signal: new AbortController().signal }
      expect(await connection.request('docs.get', { storyId: fixture.story.story.id }, capture)).toMatchObject({ body: 'lazy-doc-body', epoch: 'immutable-build' })
      expect(await connection.request('source.get', { storyId: fixture.story.story.id, mode: 'raw' }, capture)).toMatchObject({ body: expect.stringContaining('source-body'), revision: 'immutable-build' })
      expect(await connection.request('catalog.search', { query: 'lazy-doc-body' }, capture)).toEqual([expect.objectContaining({ kind: 'docs', target: { storyId: fixture.story.story.id, variantId: null } })])
      await expect(connection.request('docs.get', { storyId: '../../secret' }, capture)).rejects.toMatchObject({ code: 'STORY_NOT_FOUND' })
      await connection.close()
      await expect(connection.request('docs.get', { storyId: fixture.story.story.id }, capture)).rejects.toMatchObject({ code: 'NOT_CONNECTED' })
    }
  })

  it('lets a replacement connection re-read documentation after the server retired its asset', async () => {
    const source = createEmbedSource(fixture.context, fixture.catalog, 'local')
    const descriptor = source.getDescriptor()
    const storyId = fixture.story.story.id
    let response: 'retired' | 'malformed' | 'valid' = 'retired'
    const fetcher: typeof fetch = async () => {
      if (response === 'retired') {
        return Response.json({ code: 'STALE_REVISION' }, { status: 404 })
      }
      if (response === 'malformed') {
        return Response.json({ storyId, body: 42 })
      }
      return Response.json(await source.getDocs(storyId, descriptor.revision))
    }
    /** One docs read owned by its connection's current publication. */
    async function readDocs(docsCache?: LocalDocsCache) {
      const connection = await createEmbedSourceConnection({ url: 'https://book.test/nested/book/', descriptor, fetcher, docsCache })
      const { sourceId, epoch, revision } = connection.descriptor
      try {
        return await connection.request('docs.get', { storyId }, { sessionId: 's', connectionId: connection.id, sourceId, epoch, revision, signal: new AbortController().signal })
      }
      finally { await connection.close() }
    }
    const docsCache: LocalDocsCache = {}
    await expect(readDocs(docsCache)).rejects.toMatchObject({ code: 'STALE_REVISION' })
    // A refused read is not remembered: the next one asks the server again.
    response = 'malformed'
    await expect(readDocs(docsCache)).rejects.toThrow('Invalid content identity/body')
    response = 'valid'
    expect(await readDocs(docsCache)).toMatchObject({ body: 'lazy-doc-body' })
    response = 'retired'
    expect(await readDocs(docsCache)).toMatchObject({ body: 'lazy-doc-body' })
    // Connections that did not opt into reuse keep asking their own fetcher.
    await expect(readDocs()).rejects.toMatchObject({ code: 'STALE_REVISION' })
  })

  it('publishes completed HMR revisions, rejects old ownership and ignores closed callbacks', async () => {
    const source = createEmbedSource(fixture.context, fixture.catalog)
    let update: (value: any) => void
    let disposed = false
    const fetcher: typeof fetch = async () => Response.json(source.getDescriptor())
    const connection = await createEmbedSourceConnection({ url: 'https://book.test/nested/book/', fetcher, subscribe: (listener) => {
      update = listener
      return () => {
        disposed = true
      }
    } })
    const notifications: unknown[] = []
    connection.subscribe(event => notifications.push(event))
    const initial = connection.descriptor
    const capture = { sessionId: 's', connectionId: connection.id, sourceId: initial.sourceId, epoch: initial.epoch, revision: initial.revision, signal: new AbortController().signal }
    fixture.story.story.title = 'Updated'
    await fixture.catalog.publish(fixture.context)
    update(source.getDescriptor())
    expect(connection.descriptor.catalog.stories[0].title).toBe('Updated')
    expect(notifications).toHaveLength(1)
    await expect(connection.request('docs.get', { storyId: fixture.story.story.id }, capture)).rejects.toMatchObject({ code: 'STALE_REVISION' })
    await connection.close()
    update(null)
    expect(notifications).toHaveLength(1)
    expect(disposed).toBe(true)
  })

  it('reads supplied standalone projection without public bridge discovery or origin overrides', async () => {
    const descriptor = structuredClone(createEmbedSource(fixture.context, fixture.catalog).getDescriptor())
    descriptor.capabilities.openInEditor = { available: true }
    const acceptedTitle = descriptor.catalog.stories[0].title
    const requests: string[] = []
    const fetcher: typeof fetch = async (input) => {
      requests.push(new URL(String(input)).pathname)
      return String(input).endsWith('histoire-embed.json') ? Response.json(descriptor) : new Response(null, { status: 204 })
    }
    const connection = await createEmbedSourceConnection({ url: 'https://book.test/nested/book/', descriptor, actionBase: '__histoire/local/', fetcher })
    try {
      descriptor.catalog.stories[0].title = 'Mutated by caller after admission'
      expect(requests).toEqual([])
      expect(connection.allowedOrigins).toEqual([])
      expect(connection.descriptor.catalog.stories[0].title).toBe(acceptedTitle)
      const capture = { sessionId: 'local', connectionId: connection.id, sourceId: descriptor.sourceId, epoch: descriptor.epoch, revision: descriptor.revision, signal: new AbortController().signal }
      await connection.request('openInEditor', { storyId: fixture.story.story.id, variantId: null }, capture)
      expect(requests).toEqual(['/nested/book/__histoire/local/editor'])
    }
    finally {
      await connection.close()
    }
  })

  /** Embed-only portable fields stay mandatory when a descriptor has an SDK brand. */
  it('rejects SDK-accepted descriptors that omit required embed fields', async () => {
    const source = sourceFixture()
    const session = createHistoireSessionWithAdapters({ url: 'https://book.test/nested/book/' }, source.adapters)
    await session.connect()

    try {
      const accepted = getAcceptedHistoireSessionDescriptor(session)
      expect(accepted.embed).toBeUndefined()
      await expect(createEmbedSourceConnection({ url: 'https://book.test/nested/book/', descriptor: accepted }))
        .rejects
        .toThrow('Source descriptor lacks required portable fields')
    }
    finally {
      await session.dispose()
    }
  })
})
