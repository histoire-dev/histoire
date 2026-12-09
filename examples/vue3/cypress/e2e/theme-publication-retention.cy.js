/// <reference types="cypress" />

import { getGeneratedSource } from '../../../cypress/workbench-actions.js'

/** Existing canonical Vue fixture. */
const demo = '/story/src-components-demo-story-vue?variantId=src-components-demo-story-vue-0'
/** Exact current-source docs rendering, excluding unrelated hidden metadata. */
const docs = '[aria-label="Histoire documentation"]'

describe('Retention across unrelated theme publication', () => {
  beforeEach(() => {
    cy.viewport(1600, 1000)
  })

  it('retains expanded source and copies current content after unrelated theme publication', () => {
    cy.visit(demo)
    cy.getPreviewIframeBody().contains('Hello world!')
    cy.window().then((window) => {
      cy.stub(window.navigator.clipboard, 'writeText').resolves().as('sourceClipboard')
    })
    getGeneratedSource().should('contain', 'Hello world!').invoke('text').as('currentSource')
    cy.get('.histoire-provider').invoke('attr', 'data-histoire-appearance').then((appearance) => {
      cy.get('[aria-label="Workbench"] [aria-label="Toggle dark mode"]').click()
      cy.get('.histoire-provider').should('not.have.attr', 'data-histoire-appearance', appearance)
    })
    cy.get('@currentSource').then((source) => {
      cy.get('[data-test-id="story-source-code"] pre code').should('have.text', source)
      cy.get('[aria-label="Copy source"]').should('not.be.disabled').click()
      cy.get('@sourceClipboard').should('have.been.calledOnceWithExactly', source)
      cy.get('[aria-label="Source copied"]').should('be.visible')
    })
  })

  it('retains docs-only Markdown scroll and title after unrelated theme publication', () => {
    cy.visit('/story/src-longfile1-story-js?variantId')
    cy.contains(`${docs} h1`, 'How to write stories?').should('be.visible')
    cy.get('main[data-histoire-docs-scroll]').scrollTo(0, 400).invoke('prop', 'scrollTop').should('be.greaterThan', 300).then((scrollTop) => {
      cy.get('[aria-label="Workbench"] [aria-label="Toggle dark mode"]').click()
      cy.get('main[data-histoire-docs-scroll]').should(($page) => {
        expect($page[0].scrollTop, 'same rendered document scroll').to.be.closeTo(scrollTop, 1)
      })
      cy.get(`${docs} h1`).should('have.length', 1).and('contain', 'How to write stories?')
      cy.get('.histoire-markdown-path').should('contain', 'src/LongFile1.story.md')
    })
  })
})
