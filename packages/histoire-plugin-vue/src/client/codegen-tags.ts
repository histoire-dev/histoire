import { indent, voidElements } from '@histoire/shared'

/** Keep literal text out of Pug interpolation and HTML markup. */
export function pugText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replace(/([#!])(?=\{|\[)/g, char => char === '#' ? '&#35;' : '&#33;')
}

/** Quote Vue binding expressions as Pug string literals, including multiline values. */
function pugAttribute(lines: string[]) {
  const attr = lines.join('\n')
  const start = attr.indexOf('="')
  return start < 0 ? attr : attr.slice(0, start + 1) + JSON.stringify(attr.slice(start + 2, -1))
}

/** Render a Pug node with indentation in place of closing tags. */
export function pugTag(name: string, attrs: string[][], children: string[], text: boolean) {
  const tag = attrs.length ? `${name}(${attrs.map(pugAttribute).join(', ')})` : name
  if (text && children.length === 1 && /^\w/.test(children[0])) {
    return [`${tag} ${pugText(children[0])}`]
  }
  return [tag, ...indent(text ? children.map(line => `| ${pugText(line)}`) : children)]
}

/** Preserve HTML formatting, including void elements and multiline bindings. */
export function htmlTag(tagName: string, attrs: string[][], childLines: string[], isChildText: boolean, multilineAttrs: boolean) {
  const lines: string[] = []
  // Template
  const tag = [`<${tagName}`]
  if (multilineAttrs) {
    for (const attrLines of attrs) {
      tag.push(...indent(attrLines))
    }
    if (childLines.length > 0) {
      tag.push('>')
    }
  }
  else {
    if (attrs.length === 1) {
      tag[0] += ` ${attrs[0]}`
    }
    if (childLines.length > 0) {
      tag[0] += '>'
    }
  }

  const isVoid = voidElements.includes(tagName.toLowerCase())

  if (childLines.length > 0) {
    if (childLines.length === 1 && tag.length === 1 && !attrs.length && isChildText) {
      lines.push(`${tag[0]}${childLines[0]}</${tagName}>`)
    }
    else {
      lines.push(...tag)
      lines.push(...indent(childLines))
      lines.push(`</${tagName}>`)
    }
  }
  else if (tag.length > 1) {
    lines.push(...tag)
    lines.push(isVoid ? '>' : '/>')
  }
  else {
    lines.push(`${tag[0]}${isVoid ? '' : ' /'}>`)
  }
  return lines
}
