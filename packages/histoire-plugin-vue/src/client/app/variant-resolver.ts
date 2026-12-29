import type { Story, Variant } from '@histoire/shared'
import type { VNode, VNodeArrayChildren, VNodeChild } from 'vue'
import { cloneVNode, createCommentVNode, isVNode, toRaw } from 'vue'

/** One slot level. Vue keys are unique among siblings only. */
interface Branch {
  /** Catalog ID assigned to this declaration at initial render. */
  id?: string
  /** Keyed declarations, including compiler-generated v-if branch keys. */
  keyed?: Map<PropertyKey, Branch>
  /** Positions of unkeyed declarations, counting empty v-if placeholders. */
  positions?: Branch[]
}

/** Whether a slot entry declares a Histoire variant. */
function isVariantDeclaration(child: VNodeChild): boolean {
  return isVNode(child) && typeof child.type === 'object' && '__histoireType' in child.type && child.type.__histoireType === 'variant'
}

/** Declaration identities from the configuration pass, shared by canvas and controls. */
const declarations = new WeakMap<Story, Branch>()

/**
 * Collection generates IDs by declaration order. Record that order before
 * setupApp or restored state can change which variants are visible. A new
 * configuration pass replaces the map without changing existing renderers.
 */
export function createVariantResolver(owner: Story, mode: 'mount' | 'render') {
  const storyKey = toRaw(owner)
  const configured = mode === 'render' && declarations.get(storyKey)
  const root: Branch = configured || {}
  let initial = !configured

  /** Only record initial declarations. Later keys cannot grow the registry. */
  function childBranch(parent: Branch, position: number, key?: PropertyKey): Branch {
    if (!initial) {
      return (key == null ? parent.positions?.[position] : parent.keyed?.get(key)) ?? {}
    }

    const branch: Branch = {}
    if (key == null) {
      parent.positions ??= []
      parent.positions[position] = branch
    }
    else {
      parent.keyed ??= new Map()
      parent.keyed.set(key, branch)
    }
    return branch
  }

  /** Match each variant declaration to its current catalog entry. */
  return (nodes: VNode[], story: Story, bind: (node: VNode, variant: Variant) => VNode) => {
    let index = 0
    // Test sessions own one target. Still walk every declaration to preserve
    // implicit IDs and keyed branches, without mounting unrelated components.
    const target = story.testVariant
    const catalog = target ? toRaw(story.variants) : story.variants
    const candidates = target ? [target] : catalog
    const variants = new Map(candidates.map(variant => [variant.id, variant]))

    /** Copy only the paths containing variant declarations. */
    function visit(children: VNodeArrayChildren, parent: Branch): VNodeArrayChildren {
      // Pure v-for lists need no comment placeholders in isolated tests.
      // Mixed slots keep their positions so adjacent components stay mounted.
      const selected: VNodeArrayChildren | undefined = target && children.every(isVariantDeclaration) ? [] : undefined
      let result: VNodeArrayChildren | undefined
      children.forEach((child, position) => {
        let replacement: VNodeChild
        if (Array.isArray(child)) {
          replacement = visit(child, childBranch(parent, position))
        }
        else if (isVNode(child)) {
          if (isVariantDeclaration(child)) {
            const branch = childBranch(parent, position, child.key)
            if (initial) {
              branch.id = catalog[index++]?.id
            }
            const variant = variants.get(child.props?.id ?? branch.id)
            if (selected) {
              if (variant) {
                selected.push(bind(child, variant))
              }
              return
            }
            replacement = variant ? bind(child, variant) : createCommentVNode()
          }
          else if (Array.isArray(child.children)) {
            const nested = visit(child.children, childBranch(parent, position, child.key))
            if (nested !== child.children) {
              replacement = cloneVNode(child)
              replacement.children = nested
            }
          }
        }
        if (replacement && replacement !== child) {
          result ??= children.slice()
          result[position] = replacement
        }
      })
      return selected ?? result ?? children
    }

    // Top-level slots are normalized VNodes and we only replace them with VNodes.
    const result = visit(nodes, root) as VNode[]
    if (initial && mode === 'mount') {
      declarations.set(storyKey, root)
    }
    initial = false
    return result
  }
}
