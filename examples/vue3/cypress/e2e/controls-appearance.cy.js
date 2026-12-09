/// <reference types="cypress" />

/** Theme updates preserve sandbox document and live drafts. */
describe('Live controls appearance', () => {
  it('keeps controls document and draft across theme toggles in both directions', () => {
    cy.clearLocalStorage()
    cy.viewport(1600, 1000)
    cy.visit('/story/src-components-controlsoverlays-story-vue?variantId=src-components-controlsoverlays-story-vue-0')
    cy.getControlsIframeBody({ timeout: 20000 }).then(($body) => {
      const document = $body[0].ownerDocument
      cy.wrap($body).find('input[type="text"]').clear().type('Draft intact')
      cy.get('.histoire-app').invoke('attr', 'data-histoire-appearance').then((initial) => {
        for (const appearance of [initial === 'dark' ? 'light' : 'dark', initial]) {
          cy.get('[aria-label="Toggle dark mode"]').click()
          cy.get('.histoire-app').should('have.attr', 'data-histoire-appearance', appearance)
          cy.getControlsIframeBody().find('input[type="text"]').should(($input) => {
            expect($input[0].ownerDocument, 'same controls document').to.equal(document)
            expect($input.val(), 'live draft preserved').to.equal('Draft intact')
          })
        }
      })
    })
    cy.getPreviewIframeBody().contains('Draft intact')
  })
})
