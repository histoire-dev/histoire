import { symlink } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { boundedCommentAgentReply } from '../comments/capacity.js'
import { writeCommentsFile } from '../comments/file.js'
import { createCommentsStore } from '../comments/store.js'
import { validateCommentMessage } from '../comments/validate.js'
import { commentFixture, commentMessages } from './utils/comments.js'
import { deferred } from './utils/mcp/deferred.js'
import { createMcpProjectFixture } from './utils/mcp/project.js'

describe('comment delivery capacity', () => {
  it('continues past the former project file size without dropping other conversations', async () => {
    const fixture = await createMcpProjectFixture()
    const comments = Array.from({ length: 260 }, () => commentFixture({ body: 'x'.repeat(8192) }))
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    try {
      await writeCommentsFile(fixture.root, '.histoire/threads.json', comments)
      await store.send([comments[0].id], 'agent', async () => ({ text: 'Completed' }))
      const saved = await store.list()
      expect(saved.map(item => item.id)).toEqual(comments.map(item => item.id))
      expect(saved[0].thread[0].body).toBe('Completed')
    }
    finally { await fixture.close() }
  })

  it('continues a full thread without losing history or leaving it working', async () => {
    const fixture = await createMcpProjectFixture()
    const comment = commentFixture({ thread: commentMessages(63) })
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    const runner = vi.fn(async (_comment, working) => {
      await working()
      return { text: 'Completed' }
    })
    try {
      await writeCommentsFile(fixture.root, '.histoire/threads.json', [comment])
      await store.send([comment.id], 'agent', runner)
      await store.reply(comment.id, 'One more')
      await store.send([comment.id], 'agent', runner)
      expect(runner).toHaveBeenCalledTimes(2)
      expect(runner.mock.calls[1][0].thread.at(-1).body).toBe('One more')
      expect(await store.list()).toMatchObject([{ status: 'replied', thread: [...comment.thread, { body: 'Completed' }, { body: 'One more' }, { body: 'Completed' }] }])
    }
    finally { await fixture.close() }
  })

  it.each([
    { label: 'short', text: 'Completed', attempts: 34 },
    { label: '8192-character', text: 'x'.repeat(8192), attempts: 6 },
  ])('retains every completed $label reply without clipping history', async ({ text, attempts }) => {
    const fixture = await createMcpProjectFixture()
    const comment = commentFixture()
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    const runner = vi.fn(async (_comment, working) => {
      await working()
      return { text }
    })
    try {
      await store.upsert(comment)
      for (let index = 0; index < attempts; index++) {
        await store.send([comment.id], 'agent', runner)
        await store.reply(comment.id, 'Continue')
      }
      const [saved] = await store.list()
      expect(runner).toHaveBeenCalledTimes(attempts)
      expect(saved.status).toBe('draft')
      expect(saved.thread.filter(message => message.author === 'agent').map(message => message.body)).toEqual(Array.from({ length: runner.mock.calls.length }, () => text))
    }
    finally { await fixture.close() }
  })

  it('preserves escaped agent output beyond the former reply budget', async () => {
    const fixture = await createMcpProjectFixture()
    const comment = commentFixture()
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    try {
      await store.upsert(comment)
      await store.send([comment.id], 'agent', async (_comment, working) => {
        await working()
        return { text: '\u0001'.repeat(8192) }
      })
      const [saved] = await store.list()
      expect(saved.status).toBe('replied')
      expect(saved.thread[0].body).toBe('\u0001'.repeat(8192))
    }
    finally { await fixture.close() }
  })

  it.each(['physical', 'alias'])('preserves delivery ownership across $0 root when resolved and reopened during a pending reply', async (mode) => {
    const fixture = await createMcpProjectFixture()
    const comment = commentFixture({ thread: commentMessages(63) })
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    const alias = join(fixture.root, 'alias')
    if (mode === 'alias') await symlink(fixture.root, alias, 'dir')
    const other = createCommentsStore({ root: mode === 'alias' ? alias : fixture.root, file: '.histoire/threads.json', enabled: true })
    const started = deferred<void>()
    const finished = deferred<{ text: string }>()
    try {
      await writeCommentsFile(fixture.root, '.histoire/threads.json', [comment])
      const sending = store.send([comment.id], 'agent', async (_comment, working) => {
        await working()
        started.resolve()
        return finished.promise
      })
      await started.promise
      await store.resolve(comment.id, true)
      await store.resolve(comment.id, false)
      await expect(store.reply(comment.id, 'Fill pending history')).rejects.toThrow('Cannot reply while agent is working')
      await expect(other.reply(comment.id, 'Other client')).rejects.toThrow('Cannot reply while agent is working')
      finished.resolve({ text: 'Completed' })
      await sending
      expect(await store.list()).toMatchObject([{ status: 'replied', thread: [...comment.thread, { body: 'Completed' }] }])
    }
    finally {
      finished.resolve({ text: 'Completed' })
      await store.close()
      await fixture.close()
    }
  })

  it('settles failed delivery without requiring another message slot after an external history change', async () => {
    const fixture = await createMcpProjectFixture()
    const comment = commentFixture({ thread: commentMessages(63) })
    const store = createCommentsStore({ root: fixture.root, file: '.histoire/threads.json', enabled: true })
    try {
      await writeCommentsFile(fixture.root, '.histoire/threads.json', [comment])
      await store.send([comment.id], 'agent', async (_comment, working) => {
        await working()
        const [current] = await store.list()
        await writeCommentsFile(fixture.root, '.histoire/threads.json', [{ ...current, thread: [...current.thread, { author: 'user', body: 'External edit', at: '2026-10-04T10:00:00.000Z' }] }])
        throw new Error('Runner unavailable')
      })
      expect(await store.list()).toMatchObject([{ status: 'draft', thread: [...comment.thread, { body: 'External edit' }, { author: 'agent', failed: true }] }])
    }
    finally { await fixture.close() }
  })

  it('persists display-only agent steps and keeps recent steps alongside long reply text', () => {
    const step = (index: number) => ({ id: `t${index}`, kind: 'read' as const, title: `Read file ${index} ${'x'.repeat(200)}`, status: 'completed' as const, target: `src/${index}.ts` })
    const short = boundedCommentAgentReply({ text: 'Done', steps: [step(0)] }, 'agent')
    expect(short.steps).toEqual([{ ...step(0), title: step(0).title.slice(0, 120) }])
    const long = boundedCommentAgentReply({ text: '€'.repeat(6000), steps: Array.from({ length: 300 }, (_, index) => step(index)) }, 'agent')
    expect(long.body).toBe('€'.repeat(6000))
    expect(long.steps!.length).toBe(64)
    expect(long.steps!.at(-1)?.id).toBe('t299')
  })
  it('persists the last agent plan, rejects invalid plans and keeps plans alongside long replies', () => {
    const plan = [{ content: 'Read story', status: 'completed' as const, priority: 'high' as const }, { content: 'Add prop', status: 'in_progress' as const }]
    expect(boundedCommentAgentReply({ text: 'Done', plan }, 'agent').plan).toEqual(plan)
    expect(() => validateCommentMessage({ author: 'agent', body: 'Done', at: '2026-10-03T10:00:00.000Z', plan: [{ content: 'x', status: 'skipped' }] })).toThrow()
    const long = boundedCommentAgentReply({ text: '€'.repeat(7000), plan: Array.from({ length: 50 }, (_, index) => ({ content: `${index} ${'y'.repeat(290)}`, status: 'pending' as const })) }, 'agent')
    expect(long.body).toBe('€'.repeat(7000))
    expect(long.plan).toHaveLength(50)
  })
  it('persists plan decisions, names an empty kept-planning reply and bounds plan metadata independently', () => {
    const decisions = [{ plan: '# Plan', outcome: 'approved' as const }, { plan: '# Plan 2', outcome: 'kept-planning' as const }]
    expect(boundedCommentAgentReply({ text: 'Done', decisions }, 'agent')).toMatchObject({ body: 'Done', decisions })
    expect(boundedCommentAgentReply({ text: '', decisions }, 'agent').body).toBe('Kept planning.')
    expect(boundedCommentAgentReply({ text: '', decisions: decisions.slice(0, 1) }, 'agent').body).toBe('Agent completed without a text reply.')
    expect(() => validateCommentMessage({ author: 'agent', body: 'Done', at: '2026-10-03T10:00:00.000Z', decisions: [{ plan: 'x', outcome: 'maybe' }] })).toThrow()
    const long = boundedCommentAgentReply({ text: '€'.repeat(6000), decisions: [{ plan: 'p'.repeat(40_000), outcome: 'kept-planning' }] }, 'agent')
    expect(long.body).toBe('€'.repeat(6000))
    expect(long.decisions).toHaveLength(1)
    expect(long.decisions![0].plan.length).toBe(16_000)
    expect(long.decisions![0].plan).toMatch(/^p+\n\n\[Plan truncated to fit comment capacity\.\]$/)
  })
})
