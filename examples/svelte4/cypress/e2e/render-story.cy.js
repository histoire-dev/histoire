/// <reference types="cypress" />

import { getCanvasVariantBody } from '../../../cypress/workbench-actions.js'

describe('Story render', () => {
  it('should display the story content', () => {
    cy.visit('/story/src-meow-story-svelte?variantId=src-meow-story-svelte-0')
    cy.getPreviewIframeBody().contains('😺')
  })

  it('should display the story content (grid)', () => {
    cy.visit('/story/src-cars-story-svelte')
    getCanvasVariantBody('src-cars-story-svelte', 'src-cars-story-svelte-0').contains('🚗')
    getCanvasVariantBody('src-cars-story-svelte', 'src-cars-story-svelte-1').contains('🏎️')
    getCanvasVariantBody('src-cars-story-svelte', 'src-cars-story-svelte-2').contains('🚜')
  })
})

describe('Controls render', () => {
  it('should display the controls content', () => {
    cy.visit('/story/src-basebutton-story-svelte?variantId=_default')
    cy.getControlsIframeBody().contains('Disabled')
    cy.getControlsIframeBody().find('[role="checkbox"]').should('be.visible')
    cy.getControlsIframeBody().contains('Size')
    cy.getControlsIframeBody().should('not.contain', 'Click me!')
  })

  /** Each variant of a controls-slot story must expose its own labelled checkbox. */
  const slotStories = [
    { name: 'shared controls slot', story: 'sharecontrols', labels: [['Disabled'], ['Disabled']] },
    { name: 'variant controls slot', story: 'controlsvariant', labels: [['Content 1', 'Disabled 1'], ['Content 2', 'Disabled 2']] },
  ]
  for (const { name, story, labels } of slotStories) {
    it(`should display the controls content (${name})`, () => {
      for (const [index, texts] of labels.entries()) {
        cy.visit(`/story/src-${story}-story-svelte?variantId=src-${story}-story-svelte-${index}`)
        for (const text of texts) cy.getControlsIframeBody().contains(text)
        cy.getControlsIframeBody().find('[role="checkbox"]').should('be.visible')
      }
    })
  }
})
