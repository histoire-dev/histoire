import type { AST } from 'svelte/compiler'
import { createRequire } from 'node:module'
import { join } from 'pathe'

/**
 * Only exchange bound fields. Other locals can hold private data, timers or
 * non-serializable resources that belong to one mount. Skip DOM refs too.
 */
function boundFields(fragment: AST.Fragment) {
  const fields = new Set<string>()

  /** Follow template children, including fragments nested inside variants. */
  function visit(node: unknown) {
    if (!node || typeof node !== 'object') {
      return
    }
    if ('type' in node && node.type === 'BindDirective') {
      const binding = node as AST.BindDirective
      if (binding.name !== 'this') {
        let target = binding.expression
        while (target.type === 'MemberExpression') {
          if (target.object.type !== 'Identifier' && target.object.type !== 'MemberExpression') {
            return
          }
          target = target.object
        }
        if (target.type === 'Identifier') {
          fields.add(target.name)
        }
      }
      return
    }
    for (const child of Object.values(node)) {
      visit(child)
    }
  }

  visit(fragment)
  return fields
}

/**
 * Svelte 5 dropped the capture/inject hooks used by the Svelte 4 renderer.
 * Export an equivalent interface from legacy stories so the compiler itself
 * tracks reads and assignments, including in optimized static builds.
 */
export function svelteStoryState(root: string) {
  const require = createRequire(join(root, 'package.json'))
  const { parse, VERSION } = require('svelte/compiler') as typeof import('svelte/compiler')
  if (!VERSION.startsWith('5.')) {
    return
  }

  return {
    name: 'histoire:svelte-story-state',
    enforce: 'pre' as const,
    /** Only instrument instance locals of stories using the injected Hst prop. */
    transform(code: string, id: string) {
      if (!id.endsWith('.story.svelte')) {
        return
      }
      const { instance, fragment } = parse(code, { modern: true })
      const program = instance?.content
      if (!program?.body.some(statement => statement.type === 'ExportNamedDeclaration'
        && statement.declaration?.type === 'VariableDeclaration'
        && statement.declaration.declarations.some(({ id }) => id.type === 'Identifier' && id.name === 'Hst'))) {
        return
      }

      const fields = boundFields(fragment)
      const names = program.body.flatMap(statement =>
        statement.type === 'VariableDeclaration' && statement.kind === 'let'
          ? statement.declarations.flatMap(({ id }) => id.type === 'Identifier' && fields.has(id.name) ? [id.name] : [])
          : [],
      )
      if (!names.length) {
        return
      }

      // Never shadow a user's binding in the generated assignment function.
      let input = '__next'
      while (names.includes(input)) {
        input += '_'
      }
      const assignments = names.map(name =>
        `if (Object.hasOwn(${input}, '${name}')) ${name} = ${input}.${name};`,
      ).join(' ')
      const bridge = `
export const __histoireState = {
  captureState() { return { ${names.join(', ')} } },
  injectState(${input}) { ${assignments} }
}
`
      const { end } = program as typeof program & { end: number }
      return code.slice(0, end) + bridge + code.slice(end)
    },
  }
}
