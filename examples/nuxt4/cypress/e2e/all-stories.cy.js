/// <reference types="cypress" />

import { getTreeStory, visitStories } from '../../../cypress/workbench-actions.js'

/** Build mode serves collected descriptor through its real immutable asset URL. */
const descriptorUrl = Cypress.env('workbenchMode') === 'dev' ? '/__histoire/local/descriptor.json' : '/assets/histoire-local.json'

describe('Stories list', () => {
  it('should display all collected stories', () => {
    cy.clearLocalStorage()
    visitStories()
    cy.request(descriptorUrl).its('body.catalog.stories').then((stories) => {
      cy.get('[aria-label="Stories"] .stories-count').should('have.text', `${stories.length} stories`)
    })
    getTreeStory('BaseButton')
    getTreeStory('BaseButton with NuxtLink')
  })
})
