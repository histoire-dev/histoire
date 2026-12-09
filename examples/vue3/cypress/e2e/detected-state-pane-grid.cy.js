/// <reference types="cypress" />

import { expectDetectedState, selectCanvasVariant } from '../../../cypress/workbench-actions.js'

describe('Detected state pane in grid stories', () => {
  const storyPath = '/story/src-components-detectedstatepane-story-vue?variantId=src-components-detectedstatepane-story-vue-0'

  beforeEach(() => {
    cy.viewport(1600, 1000)
    cy.visit(storyPath)
    cy.get('[data-test-id="story-side-panel"]').should('be.visible')
    cy.getPreviewIframeBody()
  })

  it('shows selected variant detected state for first, middle, and last grid variants', () => {
    expectDetectedState({ state: ['label'] })

    selectCanvasVariant('two fields', 'src-components-detectedstatepane-story-vue-1')
    expectDetectedState({ state: ['label', 'enabled'] })

    selectCanvasVariant('three fields', 'src-components-detectedstatepane-story-vue-2')
    expectDetectedState({ state: ['label', 'enabled', 'count'] })
  })
})
