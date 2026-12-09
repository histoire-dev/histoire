/// <reference types="cypress" />

describe('Markdown links', () => {
  it('keeps local anchors in-page and opens external links in a new tab', () => {
    cy.visit('/story/src-components-markdownlinks-story-vue?variantId=_default')
    cy.get('#link-to-welcome').should('have.attr', 'href', '#welcome').should('not.have.attr', 'target')
    cy.get('#link-to-history').should('have.attr', 'href', 'https://histoire.dev/').should('have.attr', 'target', '_blank')
  })

  it('copies Markdown link with local anchor while preserving host route', () => {
    cy.visit('/story/src-components-markdownlinks-story-vue?variantId')
    cy.contains('[aria-label="Histoire documentation"] h1', 'Welcome').should('be.visible')
    cy.location('href').then((url) => {
      cy.window().then((window) => {
        cy.stub(window.navigator.clipboard, 'writeText').resolves().as('anchorClipboard')
      })
      cy.get('#link-to-welcome').click()
      cy.get('button[aria-label="Copy link"]').click()
      cy.get('@anchorClipboard').should('have.been.calledWithExactly', `${url}#welcome`)
      cy.location('href').should('equal', url)
    })
  })
})
