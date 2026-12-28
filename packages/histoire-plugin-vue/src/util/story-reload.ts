import type { SFCTemplateBlock } from 'vue/compiler-sfc'
import { parse } from 'vue/compiler-sfc'

type TemplateChildren = NonNullable<SFCTemplateBlock['ast']>['children']

/** Keep definitions and their enclosing directives, including loops that generate variants. */
function storyDefinitions(children: TemplateChildren): unknown[] {
  const definitions: unknown[] = []
  for (const node of children) {
    if (node.type !== 1 /* NodeTypes.ELEMENT */) {
      continue
    }
    const nested = storyDefinitions(node.children)
    if (nested.length || /^(?:story|variant)$/i.test(node.tag)) {
      definitions.push([node.tag, node.props.map(prop => prop.loc.source), nested])
    }
  }
  return definitions
}

/** Vue patches rendered slots in place. Story setup and variant defaults require a fresh mount. */
export function getStoryReloadSource(source: string, filename: string): string | undefined {
  const { descriptor, errors } = parse(source, { filename })
  const { template } = descriptor
  if (errors.length || !template?.ast || template.src || template.lang || descriptor.scriptSetup?.attrs.vapor != null || descriptor.script?.attrs.vapor != null) {
    return
  }
  const definitions = storyDefinitions(template.ast.children)
  if (definitions.length) {
    return JSON.stringify([
      source.slice(0, template.loc.start.offset),
      definitions,
      source.slice(template.loc.end.offset),
    ])
  }
}
