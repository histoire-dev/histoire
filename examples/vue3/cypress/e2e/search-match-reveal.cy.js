/// <reference types="cypress" />

import { primaryPreviewFrame } from '../../../cypress/workbench-contract.js'

/** Search input retains its public accessible name across pane lifetimes. */
const searchInput = '[aria-label="Search stories, docs and props"]'

describe('Search match reveal', () => {
  beforeEach(() => {
    cy.viewport(1600, 1000)
  })

  it('dims nonmatching frames and pans matches without changing canonical selection or document', () => {
    cy.visit('/story/src-components-codegen-story-vue?variantId=html')
    cy.getPreviewIframeBody().contains('h1', 'Title')
    cy.get('[aria-label="Zoom level"][aria-haspopup="dialog"]').click()
    cy.contains('[role="dialog"][aria-label="Zoom level"] button', /^100%/).click()
    cy.get('[aria-label="Zoom level"]').should('contain', '100%')
    cy.location('href').as('canonicalUrl')
    cy.get(primaryPreviewFrame).its('0.contentDocument').as('canonicalDocument')
    cy.get('[data-test-id="search-btn"]').click()
    cy.get(searchInput).type('slot')
    cy.contains('[aria-label="Search scope"] button', /^Stories$/).click()
    cy.get('[aria-label="Search matches"]').should('be.visible').and('not.be.empty')
    cy.get('[data-frame-id]').should(($frames) => {
      const opacities = [...$frames].map(frame => Number(frame.ownerDocument.defaultView.getComputedStyle(frame).opacity))
      expect(opacities.filter(value => value === 1)).to.have.length.at.least(2)
      expect(opacities.filter(value => value < 1)).to.have.length.at.least(1)
    })
    cy.get(primaryPreviewFrame).should(($frame) => {
      const layer = $frame[0].closest('.histoire-frame-content')
      expect(layer, 'selected document content layer').not.to.equal(null)
      expect(Number(layer.ownerDocument.defaultView.getComputedStyle(layer).opacity), 'nonmatching canonical document is dimmed').to.be.lessThan(1)
    })
    // Already visible matches correctly need no movement; pan all targets out first.
    cy.get('[aria-label="Story canvas"]').trigger('wheel', { eventConstructor: 'WheelEvent', deltaY: 10000, bubbles: true, cancelable: true })
    cy.get('[data-frame-id]').first().then(($frame) => {
      const before = $frame[0].getBoundingClientRect()
      cy.get('[aria-label="Next search match"]').should('not.be.disabled').click()
      cy.wrap($frame).should(($moved) => {
        const after = $moved[0].getBoundingClientRect()
        expect(Math.hypot(after.x - before.x, after.y - before.y), 'match reveal pans canvas').to.be.greaterThan(1)
      })
    })
    cy.get('[aria-label="Search matches"]').invoke('text').should('match', /^1 \/ \d+$/)
    cy.get('[aria-label="Story canvas"]').trigger('wheel', { eventConstructor: 'WheelEvent', deltaY: 10000, bubbles: true, cancelable: true })
    cy.get('[data-frame-id]').first().then(($frame) => {
      const before = $frame[0].getBoundingClientRect()
      cy.get('[aria-label="Previous search match"]').should('not.be.disabled').click()
      cy.wrap($frame).should(($moved) => {
        const after = $moved[0].getBoundingClientRect()
        expect(Math.hypot(after.x - before.x, after.y - before.y), 'previous matching frame pans canvas').to.be.greaterThan(1)
      })
    })
    cy.get('[aria-label="Search matches"]').should(($status) => {
      const [position, count] = $status.text().trim().split(' / ').map(Number)
      expect(count, 'current-story matches').to.be.greaterThan(1)
      expect(position, 'previous from first match wraps to last').to.equal(count)
    })
    cy.get('@canonicalUrl').then(url => cy.location('href').should('equal', url))
    cy.get('@canonicalDocument').then(document => cy.get(primaryPreviewFrame).its('0.contentDocument').should('equal', document))
    // Match reveal intentionally leaves nonmatching canonical frame offscreen.
    // Its document stays authoritative without requiring canvas visibility.
    cy.get('@canonicalDocument').its('body').then(cy.wrap).contains('h1', 'Title')
  })
})
