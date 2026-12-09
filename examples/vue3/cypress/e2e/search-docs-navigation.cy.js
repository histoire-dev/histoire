/// <reference types="cypress" />

/** Search input retains its public accessible name across pane lifetimes. */
const searchInput = '[aria-label="Search stories, docs and props"]'
/** Exact current-source docs rendering, excluding unrelated hidden metadata. */
const docs = '[aria-label="Histoire documentation"]'
/** Existing canonical Vue fixture. */
const demo = '/story/src-components-demo-story-vue?variantId=src-components-demo-story-vue-0'

describe('Search docs navigation', () => {
  beforeEach(() => {
    cy.viewport(1600, 1000)
  })

  it('keeps narrow Docs Search activation and explicit deep-link anchor through Ctrl+K dismissal', () => {
    cy.viewport(390, 844)
    cy.visit(demo)
    cy.getPreviewIframeBody().contains('Hello world!')
    cy.get('[data-test-id="search-btn"]').click()
    cy.contains('[aria-label="Search scope"] button', /^Docs$/).click()
    cy.get(searchInput).type('usage notes')
    cy.contains('[data-test-id="search-item"][data-search-kind="docs"]', 'Docs').click()
    cy.location('pathname').should('equal', '/story/src-components-docs-story-vue')
    cy.location('search').should('include', 'variantId').and('include', 'tab=docs')
    cy.contains('[aria-label="Inspector"] [role="tab"]', /^\s*Docs\s*$/).should('have.attr', 'aria-selected', 'true')
    cy.contains(`${docs} h1`, /^Component documentation/).should('be.visible')
    cy.get('[data-test-id="search-modal"]').should('not.exist')
    cy.get('[data-test-id="search-btn"]').should('be.focused').trigger('keydown', {
      eventConstructor: 'KeyboardEvent',
      key: 'k',
      code: 'KeyK',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    cy.get(searchInput).should('be.focused').type('Link to welcome')
    cy.contains('[aria-label="Search scope"] button', /^Docs$/).click()
    cy.contains('[data-test-id="search-item"][data-search-kind="docs"]', 'MarkdownLinks').click()
    cy.location('pathname').should('equal', '/story/src-components-markdownlinks-story-vue')
    cy.location('search').should('include', 'tab=docs')
    cy.get('[data-test-id="search-modal"]').should('not.exist')
    cy.get('[data-test-id="search-btn"]').should('be.focused')
    // Host deep link supplies URL anchor; native docs links keep navigation local.
    cy.visit('/story/src-components-markdownlinks-story-vue?variantId&tab=docs#welcome')
    cy.get(`${docs} h1#welcome`).should('be.visible').and('contain', 'Welcome')
    cy.location('hash').should('equal', '#welcome')
    cy.get('#link-to-welcome').should('be.visible').click()
    cy.location('hash').should('equal', '#welcome')
    cy.get('[data-test-id="search-btn"]').trigger('keydown', {
      eventConstructor: 'KeyboardEvent',
      key: 'k',
      code: 'KeyK',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    cy.get(searchInput).should('be.focused').type('{esc}')
    cy.get('[data-test-id="search-modal"]').should('not.exist')
    cy.location('hash').should('equal', '#welcome')
    cy.location('search').should('include', 'tab=docs')
  })
})
