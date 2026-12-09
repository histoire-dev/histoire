/// <reference types="cypress" />

const wrapper = '.histoire-generic-render-story .global-wrapper'

/**
 * Visits a wrapper story variant and asserts whether the global wrapper decorates it.
 * @param {string} story story file slug
 * @param {number} index variant index
 * @param {string} text variant text proving render
 * @param {boolean} applied expected wrapper state
 */
function expectWrapper(story, index, text, applied) {
  cy.visit(`/story/src-components-${story}-story-vue?variantId=src-components-${story}-story-vue-${index}`)
  cy.getPreviewIframeBody().contains(text)
  cy.getPreviewIframeBody().find(wrapper).should('have.attr', 'data-wrapper-applied', String(applied))
}

describe('Wrapper', () => {
  it('should display the wrapper', () => {
    cy.visit('/story/src-components-meow-story-vue?variantId=src-components-meow-story-vue-0')
    cy.getPreviewIframeBody().find(wrapper).should('have.attr', 'data-wrapper-applied', 'true')
  })

  it('should not apply wrapper with story disabling it', () => {
    expectWrapper('wrappermetaonstory', 0, '🙀', false)
    expectWrapper('wrappermetaonstory', 1, '😼', false)
  })

  it('should not apply wrapper with variant disabling it', () => {
    expectWrapper('wrappermetaonvariant', 0, '🙀', true)
    expectWrapper('wrappermetaonvariant', 1, '😼', false)
  })
})
