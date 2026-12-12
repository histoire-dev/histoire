import { writeFileSync } from 'node:fs'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createMarkdownFilesWatcher, scanMarkdownFiles } from '../../markdown.js'
import { findAllStories, watchStories } from '../../stories.js'
import { createStoryIgnore } from '../../util/story-ignore.js'
import { createMarkdownProject } from '../utils/markdown-project.js'

describe('project source discovery', () => {
  it('skips owned run outputs while retaining neighboring authored stories and docs', async () => {
    const project = await createMarkdownProject()
    project.ctx.config.storyIgnored = []
    project.ctx.config.storyMatch.push('.histoire/**/*.story.vue')
    try {
      for (const directory of ['.histoire/tmp/dev/old-run', '.histoire/tmp-sources']) {
        await mkdir(join(project.ctx.root, directory), { recursive: true })
        await project.write('<template />', `${directory}/Example.story.vue`)
        await project.write('# Docs', `${directory}/Example.story.md`)
      }
      await project.write('<template />', 'Authored.story.vue')
      await project.write('# Authored', 'Authored.story.md')
      const expected = ['.histoire/tmp-sources/Example.story.vue', 'Authored.story.vue']
      const isIgnored = createStoryIgnore(project.ctx)
      expect(isIgnored('.histoire/tmp/dev/old-run/Example.story.md')).toBe(true)
      expect(isIgnored('.histoire/tmp-sources/Example.story.md')).toBe(false)
      await findAllStories(project.ctx)
      expect(project.ctx.storyFiles.map(file => file.relativePath).sort()).toEqual(expected)
      project.ctx.storyFiles.length = 0
      const stories = await watchStories(project.ctx)
      try {
        await stories.ready
        await createMarkdownFilesWatcher(project.ctx)
        expect(project.ctx.storyFiles.map(file => file.relativePath).sort()).toEqual(expected)
        // Markdown discovery retains its existing exclusion of hidden docs.
        expect(project.ctx.markdownFiles.map(file => file.relativePath)).toEqual(['Authored.story.md'])
        const watched = Object.keys(stories.getWatched())
        expect(watched.some(directory => directory === '.histoire/tmp' || directory.startsWith('.histoire/tmp/'))).toBe(false)
        expect(project.ctx.markdownFiles.every(file => file.html?.includes('<h1'))).toBe(true)
      }
      finally { await stories.close() }
    }
    finally { await project.close() }
  })

  it.each(['dev', 'build'])('loads only matched external siblings during %s', async (mode) => {
    const project = await createMarkdownProject()
    const { ctx } = project
    const components = join(ctx.root, 'packages/src')
    ctx.root = join(ctx.root, 'apps/book')
    ctx.config.storyMatch.push('../../packages/src/**/*.story.vue')
    const story = join(components, 'Button.story.vue')
    const docs = join(components, 'Button.story.md')
    try {
      await mkdir(ctx.root, { recursive: true })
      await mkdir(components, { recursive: true })
      await writeFile(story, '<template />')
      await writeFile(docs, '# Button docs')
      await writeFile(join(components, 'Other.story.md'), '# Unrelated docs')
      const stories = mode === 'dev' ? await watchStories(ctx) : undefined
      try {
        if (stories) {
          await stories.ready
          await createMarkdownFilesWatcher(ctx)
        }
        else {
          await findAllStories(ctx)
          await scanMarkdownFiles(ctx)
        }
        expect(ctx.storyFiles.map(file => file.relativePath)).toEqual(['../../packages/src/Button.story.vue'])
        const button = ctx.storyFiles[0]
        expect(button.markdownFile?.html).toContain('Button docs')

        if (!stories) {
          return
        }
        writeFileSync(docs, '# Updated docs')
        await vi.waitFor(() => expect(button.markdownFile?.html).toContain('Updated docs'))
        await unlink(docs)
        await vi.waitFor(() => expect(button.markdownFile).toBeUndefined())
        await writeFile(docs, '# New docs')
        await vi.waitFor(() => expect(button.markdownFile?.html).toContain('New docs'))

        await unlink(story)
        await vi.waitFor(() => expect(ctx.markdownFiles).toHaveLength(0))
        expect(ctx.storyFiles).toHaveLength(0)
        await writeFile(story, '<template />')
        await vi.waitFor(() => expect(ctx.storyFiles[0]?.markdownFile?.html).toContain('New docs'))
      }
      finally { await stories?.close() }
    }
    finally { await project.close() }
  })

  it('pairs external docs by the final .story. marker even when another document shares the prefix', async () => {
    const project = await createMarkdownProject()
    const { ctx } = project
    try {
      await project.write('<template />', 'Button.story.example.story.vue')
      await project.write('# Example docs', 'Button.story.example.story.md')
      await project.write('# Unrelated docs', 'Button.story.md')
      ctx.root = join(ctx.root, 'book')
      await mkdir(ctx.root)
      ctx.config.storyMatch = ['../*.story.vue']
      await findAllStories(ctx)
      await scanMarkdownFiles(ctx)
      expect(ctx.storyFiles[0].markdownFile?.html).toContain('Example docs')
      expect(ctx.markdownFiles.map(file => file.relativePath)).toEqual(['../Button.story.example.story.md'])
    }
    finally { await project.close() }
  })

  it('keeps standalone docs alongside a longer story name sharing the same prefix', async () => {
    const project = await createMarkdownProject()
    try {
      await project.write('<template />', 'Button.story.example.story.vue')
      await project.write('# Guide', 'Button.story.md')
      await findAllStories(project.ctx)
      await scanMarkdownFiles(project.ctx)
      expect(project.ctx.markdownFiles[0].storyFile?.relativePath).toBe('Button.story.js')
      expect(project.ctx.storyFiles.find(file => !file.virtual)?.markdownFile).toBeUndefined()
    }
    finally { await project.close() }
  })

  it('discovers docs and resolves links to them when the project lives below a hidden directory', async () => {
    const project = await createMarkdownProject()
    // Worktrees and caches often sit in dot directories (`.claude/worktrees/...`); only paths
    // inside the project decide whether a document is hidden.
    const root = join(project.ctx.root, '.worktrees', 'book')
    await mkdir(join(root, 'components'), { recursive: true })
    await writeFile(join(root, 'Guide.story.md'), '# Guide')
    await writeFile(join(root, 'components', 'Links.story.md'), '[Guide](../Guide.story.md)')
    project.ctx.root = root
    try {
      await createMarkdownFilesWatcher(project.ctx)
      expect(project.ctx.markdownFiles.map(file => file.relativePath).sort()).toEqual(['Guide.story.md', 'components/Links.story.md'])
      const links = project.ctx.markdownFiles.find(file => file.relativePath === 'components/Links.story.md')!
      expect(links.html).toContain('data-histoire-story-path="Guide.story.js"')
    }
    finally { await project.close() }
  })
})
