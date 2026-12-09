/// <reference types="cypress" />

/** Existing canonical Vue fixture. */
const demo = '/story/src-components-demo-story-vue?variantId=src-components-demo-story-vue-0'

describe('Story tree density', () => {
  it('shortens rows with Compact while preserving selection and distant recycled focus', () => {
    cy.viewport(1280, 600)
    cy.visit('/settings/appearance')
    cy.contains('[aria-label="Density"] button', /^Comfortable$/).click().should('have.attr', 'aria-pressed', 'true')
    cy.visit(demo)
    cy.getPreviewIframeBody().contains('Hello world!')
    cy.get('[aria-label="Story tree"]').should('be.visible')
    cy.get('[aria-label="Story tree"] [role="treeitem"]').first().then(($row) => {
      cy.wrap($row[0].getBoundingClientRect().height).as('comfortableHeight')
    })
    cy.visit('/settings/appearance')
    cy.contains('[aria-label="Density"] button', /^Compact$/).click().should('have.attr', 'aria-pressed', 'true')
    cy.visit(demo)
    cy.getPreviewIframeBody().contains('Hello world!')
    cy.get('[aria-label="Story tree"]').should('be.visible')
    cy.get('@comfortableHeight').then((comfortable) => {
      cy.get('[aria-label="Story tree"] [role="treeitem"]').first().should(($row) => {
        expect($row[0].getBoundingClientRect().height, 'Compact rows are shorter').to.be.lessThan(comfortable)
      })
    })
    cy.location('href').as('densitySelection')
    cy.get('.stories-count').invoke('text').then((count) => {
      cy.get('[aria-label="Story tree"] [role="treeitem"]').should('have.length.lessThan', Number.parseInt(count, 10))
    })
    cy.get('[aria-label="Story tree"] [role="treeitem"]').first().invoke('attr', 'data-tree-key').then((firstKey) => {
      cy.get('[aria-label="Story tree"] [role="treeitem"]').first().focus().trigger('keydown', { eventConstructor: 'KeyboardEvent', key: 'End' })
      // Reacquire focused DOM after asynchronous recycler reveal, not initial string snapshot.
      cy.focused().should(($row) => {
        expect($row.attr('role')).to.equal('treeitem')
        expect($row.attr('data-tree-key')).not.to.equal(firstKey)
      })
      cy.get('[aria-label="Story tree"] [role="treeitem"]').last().invoke('attr', 'data-tree-key').then((lastKey) => {
        cy.focused().should('have.attr', 'data-tree-key', lastKey)
      })
      cy.focused().should('be.visible').trigger('keydown', { eventConstructor: 'KeyboardEvent', key: 'Home' })
      cy.focused().should('have.attr', 'data-tree-key', firstKey).and('be.visible')
    })
    cy.get('@densitySelection').then(url => cy.location('href').should('equal', url))
    cy.getPreviewIframeBody().contains('Hello world!')
  })
})
