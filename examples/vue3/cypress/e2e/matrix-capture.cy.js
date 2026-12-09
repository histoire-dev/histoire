/// <reference types="cypress" />

import { captureMatrixCell, observeScreenshotReplies } from '../../../cypress/ui-review-capture.js'

/** Screenshot service exists only on the dev workbench. */
const describeDev = Cypress.env('workbenchMode') === 'dev' ? describe : describe.skip

describeDev('Matrix capture', () => {
  it('captures distinct PNG pixels for matrix cells sharing same base variant', () => {
    cy.visit('/story/src-components-workbenchmatrix-story-vue?variantId=default&rows=enabled&cols=emphasized', {
      onBeforeLoad(window) {
        cy.spy(window.WebSocket.prototype, 'send').as('screenshotWire')
      },
    })
    cy.getPreviewIframeBody().contains('Matrix message')
    cy.get('[aria-label="Props matrix"]').should('not.be.disabled').click()
    cy.get('[aria-label^="Select matrix cell "]').should('have.length', 4)
    cy.contains('[aria-label="Matrix base props"] .histoire-matrix-base-prop', 'message').find('input').clear().type('Matrix capture override')
    observeScreenshotReplies()
    captureMatrixCell(false, 'plainMatrixPng')
    captureMatrixCell(true, 'emphasizedMatrixPng')
    cy.get('@plainMatrixPng').then((plain) => {
      cy.get('@emphasizedMatrixPng').should('not.equal', plain)
    })
    cy.location('search').should('include', 'variantId=default').and('include', 'arrange=matrix')
  })
})
