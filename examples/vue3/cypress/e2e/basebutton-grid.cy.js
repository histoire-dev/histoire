/// <reference types="cypress" />

import { getSelectedPreviewIframe } from '../../../cypress/frame-commands.js'
import { selectCanvasVariant } from '../../../cypress/workbench-actions.js'

const viewport = 'button[aria-label="Viewport"]'
const rotate = 'button[aria-label="Rotate viewport"]'

/** Choose a viewport through the workbench menu. */
function selectViewport(option) {
  cy.get(viewport).click()
  cy.contains('[role="dialog"] button', option).click()
}

describe('BaseButton grid detection', () => {
  /** Opens canonical playground and waits until runtime admits controls. */
  function openBaseButtonStory() {
    cy.visit('/story/src-components-basebutton-story-vue?variantId=src-components-basebutton-story-vue-0')
    cy.get('[data-test-id="story-side-panel"]').should('be.visible')
    cy.getPreviewIframeBody()
  }

  /** Checks detected component count without relying on decorative layout. */
  function expectDetectedProps(componentCount) {
    cy.get('[aria-label="Controls"] fieldset').should('have.length', componentCount)
  }

  function expectNoDetectedState() {
    cy.get('[aria-label="Controls"] .histoire-generic-controls > .histoire-state-control').should('not.exist')
  }

  beforeEach(() => {
    cy.viewport(1600, 1000)
    openBaseButtonStory()
  })

  it('shows deterministic detected controls for all grid variants', () => {
    cy.location('search').should('include', 'variantId=src-components-basebutton-story-vue-0')
    // The "playground" variant defines a `#controls` slot: those custom
    // controls replace the generic editors for its own state. It also sets
    // `auto-props-disabled`, so no detected props are listed next to them.
    cy.getControlsIframeBody().within(() => {
      cy.get('[role="checkbox"][aria-label="Disabled"]').should('be.visible').and('have.attr', 'aria-checked', 'false')
      cy.get('button[aria-label="Color"][aria-haspopup="listbox"]').should('be.visible')
      cy.get('button[aria-label="Size"][aria-haspopup="listbox"]').should('be.visible')
    })
    // Accessible custom controls update the exact selected runtime, not only
    // their own appearance inside the controls replica.
    cy.getControlsIframeBody().find('[role="checkbox"][aria-label="Disabled"]').click().should('have.attr', 'aria-checked', 'true')
    cy.getPreviewIframeBody().contains('button', 'Click me').should('be.disabled')
    cy.getControlsIframeBody().find('[role="checkbox"][aria-label="Disabled"]').click().should('have.attr', 'aria-checked', 'false')
    cy.getPreviewIframeBody().contains('button', 'Click me').should('not.be.disabled')
    expectDetectedProps(0)
    expectNoDetectedState()

    // The other variants declare neither init state nor controls: only the
    // detected props of the component they render.
    selectCanvasVariant('big green button', 'src-components-basebutton-story-vue-1')
    expectDetectedProps(1)
    expectNoDetectedState()

    selectCanvasVariant('small red button', 'src-components-basebutton-story-vue-2')
    expectDetectedProps(1)
    expectNoDetectedState()
  })

  it('restores the authored viewport and flow after Auto fit content', () => {
    getSelectedPreviewIframe().should(($frame) => {
      const root = $frame[0].contentDocument.querySelector('[data-histoire-runtime-content]')
      expect(root.getBoundingClientRect().width, 'initial story flow').to.equal(200)
    })
    selectViewport('Auto fit content')
    getSelectedPreviewIframe().should($frame => expect($frame[0].clientWidth, 'fitted viewport').to.be.lessThan(200))
    selectViewport(/^From code/)
    getSelectedPreviewIframe().should(($frame) => {
      const iframe = $frame[0]
      const root = iframe.contentDocument.querySelector('[data-histoire-runtime-content]')
      expect([iframe.clientWidth, iframe.clientHeight], 'restored viewport').to.deep.equal([200, 96])
      expect(root.getBoundingClientRect().width, 'restored story flow').to.equal(200)
    })
  })

  for (const blocked of [false, true]) {
    it(`remembers a story viewport override until reload with storage writes ${blocked ? 'blocked' : 'available'}`, () => {
      if (blocked) {
        cy.window().then((window) => {
          const setItem = window.Storage.prototype.setItem
          cy.stub(window.Storage.prototype, 'setItem').callsFake(function (key, value) {
            if (key === '_histoire-ui-canvas') throw new window.DOMException('Storage write blocked', 'QuotaExceededError')
            return setItem.call(this, key, value)
          })
        })
      }
      selectViewport('Auto fit content')
      cy.get(viewport).should('contain.text', 'Auto fit')
      cy.get('[aria-label="Workbench"] [aria-label="Home"]').click()
      cy.location('pathname').should('equal', '/')
      cy.go('back')
      cy.location('pathname').should('equal', '/story/src-components-basebutton-story-vue')
      cy.get(viewport).should('contain.text', 'Auto fit')
      cy.reload()
      cy.get(viewport).should('contain.text', 'From code')
    })
  }

  it('disables rotation for From code and allows it for a preset', () => {
    cy.get(viewport).should('contain.text', 'From code')
    cy.get(rotate).should('be.disabled')
    selectViewport(/^Mobile \(Small\)/)
    cy.get(rotate).should('be.enabled').click()
    getSelectedPreviewIframe().should(($frame) => {
      expect([$frame[0].clientWidth, $frame[0].clientHeight]).to.deep.equal([560, 320])
    })
  })
})
