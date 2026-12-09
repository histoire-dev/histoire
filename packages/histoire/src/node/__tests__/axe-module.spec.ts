import { describe, expect, it } from 'vitest'
import { createAxeEngineModule } from '../virtual/axe-engine.js'

const header = '/*! axe v4.14.0 upstream license */\n'
const valid = `${header}axe.version = '4.14.0';\nwindow.axe = axe;`

describe('local axe engine module', () => {
  it('wraps the vendored engine keeping its license header', () => {
    const wrapped = createAxeEngineModule(valid)
    expect(wrapped.startsWith(header)).toBe(true)
    expect(wrapped).not.toContain('window.axe = axe;')
    expect(wrapped).toContain('export default __histoireAxeEngine')
  })

  it.each([
    ['a changed version', valid.replace('4.14.0', '4.13.0')],
    ['an absent global anchor', valid.replace('window.axe = axe;', '')],
    ['an ambiguous global anchor', `${valid}\nwindow.axe = axe;`],
    ['an absent license header', valid.replace(header, '')],
  ])('rejects %s', (_name, source) => {
    expect(() => createAxeEngineModule(source)).toThrow('Unsupported local accessibility engine')
  })
})
