/// <reference types="cypress" />

import { setSingleViewportSize, visitSingle } from '../../../cypress/single-variant.js'

const widthHandle = '[aria-label="Resize viewport width"]'
const heightHandle = '[aria-label="Resize viewport height"]'
const cornerHandle = '[data-test-id="single-resize-both"]'
/** `ui.framePadding` of this example; Fill viewport keeps that gutter on both sides of the viewport. */
const framePadding = 24

/** Center of one grip, where a drag grabs it. */
function gripCenter($handle) {
  const rect = $handle[0].getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

/** Dispatch one step of the same primary pointer. */
function pointer(chain, type, x, y) {
  chain.trigger(type, { eventConstructor: 'PointerEvent', pointerId: 41, button: 0, clientX: x, clientY: y, force: true })
}

/** Drag one grip through native pointer capture and document listeners. */
function drag(selector, deltaX, deltaY) {
  cy.get(selector).then(($handle) => {
    const { x, y } = gripCenter($handle)
    pointer(cy.wrap($handle), 'pointerdown', x, y)
    pointer(cy.document(), 'pointermove', x + deltaX, y + deltaY)
    pointer(cy.document(), 'pointerup', x + deltaX, y + deltaY)
  })
}

/** Browser hit testing must reach the grip from its visible mark outside the frame. */
function assertOutsideHit(selector) {
  cy.get(selector).should(($handle) => {
    const document = $handle[0].ownerDocument
    const frame = document.querySelector('[data-frame-id]').getBoundingClientRect()
    const clientX = selector === heightHandle ? frame.left + frame.width / 2 : frame.right + (selector === cornerHandle ? 4 : 2)
    const clientY = selector === widthHandle ? frame.top + frame.height / 2 : frame.bottom + (selector === cornerHandle ? 4 : 2)
    expect(document.elementFromPoint(clientX, clientY), 'outside divider receives pointer').to.equal($handle[0])
  })
}

describe('single variant resizing', () => {
  it('accepts pointer input on outside dividers without adding scroll overflow', () => {
    visitSingle()
    setSingleViewportSize(400, 300)
    cy.get('button[aria-label="Zoom level"]').click()
    cy.contains('[role="dialog"] button', /^100%/).click()

    for (const selector of [widthHandle, heightHandle, cornerHandle]) {
      assertOutsideHit(selector)
      drag(selector, selector === heightHandle ? 0 : 16, selector === widthHandle ? 0 : 16)
      cy.get(widthHandle).should('have.attr', 'aria-valuenow', selector === cornerHandle ? '464' : '432')
      cy.get(heightHandle).should('have.attr', 'aria-valuenow', selector === widthHandle ? '300' : selector === heightHandle ? '316' : '332')
    }
    cy.get('.histoire-single-variant').should(($surface) => {
      expect($surface[0].scrollWidth).to.equal($surface[0].clientWidth)
      expect($surface[0].scrollHeight).to.equal($surface[0].clientHeight)
    })

    setSingleViewportSize(1600, 1200)
    cy.get('.histoire-single-variant').scrollTo('bottomRight')
    for (const selector of [widthHandle, heightHandle, cornerHandle]) assertOutsideHit(selector)
    cy.get('.histoire-single-variant').then(($surface) => {
      const width = $surface[0].clientWidth
      cy.viewport(1100, 700)
      cy.get('.histoire-single-variant').should($current => expect($current[0].clientWidth).to.be.lessThan(width))
      cy.get('.histoire-single-variant').scrollTo('bottomRight')
      assertOutsideHit(cornerHandle)
    })
  })

  it('resizes with pointer and keyboard, retains document, and persists canonical dimensions', () => {
    visitSingle()
    cy.get('[data-frame-id] iframe').then(($iframe) => {
      const iframe = $iframe[0]
      cy.get(widthHandle).invoke('attr', 'aria-valuenow').then(Number).then((initialWidth) => {
        drag(widthHandle, 48, 0)
        cy.get(widthHandle).should('have.attr', 'aria-valuenow', String(initialWidth + 48))
      })
      cy.get(heightHandle).invoke('attr', 'aria-valuenow').then(Number).then((initialHeight) => {
        cy.get(heightHandle).focus().trigger('keydown', { key: 'ArrowDown', shiftKey: true })
        cy.get(heightHandle).should('have.attr', 'aria-valuenow', String(initialHeight + 32))
      })
      cy.get(widthHandle).invoke('attr', 'aria-valuenow').then(Number).then((width) => {
        cy.get(heightHandle).invoke('attr', 'aria-valuenow').then(Number).then((height) => {
          drag(cornerHandle, 24, 16)
          cy.get(widthHandle).should('have.attr', 'aria-valuenow', String(width + 24))
          cy.get(heightHandle).should('have.attr', 'aria-valuenow', String(height + 16))
        })
      })
      cy.get('[data-frame-id] iframe').should($current => expect($current[0], 'retained variant document').to.equal(iframe))
    })

    cy.get(widthHandle).invoke('attr', 'aria-valuenow').as('savedWidth', { type: 'static' })
    cy.get(heightHandle).invoke('attr', 'aria-valuenow').as('savedHeight', { type: 'static' })
    cy.reload()
    cy.get(widthHandle).should('be.visible')
    // Single-mode sizing intent is workbench memory; canonical dimensions persist separately.
    cy.get('@savedWidth').then(width => cy.window().should((window) => {
      expect(JSON.parse(window.localStorage.getItem('_histoire-sandbox-settings-v3')).responsiveWidth).to.equal(Number(width))
    }))
    cy.get('@savedHeight').then(height => cy.window().should((window) => {
      expect(JSON.parse(window.localStorage.getItem('_histoire-sandbox-settings-v3')).responsiveHeight).to.equal(Number(height))
    }))

    setSingleViewportSize(2000, 1200)
    cy.get('button[aria-label="Viewport"]').click()
    cy.contains('[role="dialog"] button', /^Fill viewport/).click()
    cy.get(widthHandle).should(($handle) => {
      const surface = $handle[0].ownerDocument.querySelector('.histoire-single-variant')
      expect(Number($handle.attr('aria-valuenow')), 'Responsive width').to.equal(surface.clientWidth - framePadding * 2)
    })
  })

  it('keeps the dragged edge under the pointer while shrinking a scrolled, overflowing viewport', () => {
    visitSingle()
    setSingleViewportSize(1600, 1200)
    cy.get('button[aria-label="Zoom level"]').click()
    cy.contains('[role="dialog"] button', /^100%/).click()

    for (const [selector, edge, deltaX, deltaY] of [[heightHandle, 'bottom', 0, -100], [widthHandle, 'right', -100, 0]]) {
      cy.get('.histoire-single-variant').scrollTo('bottomRight')
      // Grip follows the scrolled frame one measurement later.
      cy.get(selector).should(($handle) => {
        const frame = $handle[0].ownerDocument.querySelector('[data-frame-id]').getBoundingClientRect()
        const center = gripCenter($handle)
        expect(edge === 'bottom' ? center.y : center.x).to.be.closeTo(frame[edge], 3)
      })
      cy.get(selector).then(($handle) => {
        const { x, y } = gripCenter($handle)
        const size = Number($handle.attr('aria-valuenow'))
        const start = $handle[0].ownerDocument.querySelector('[data-frame-id]').getBoundingClientRect()[edge]
        pointer(cy.wrap($handle), 'pointerdown', x, y)
        // Size follows each rendered move: a browser scroll clamp between two of them must not compound.
        for (const step of [0.25, 0.5, 1]) {
          pointer(cy.document(), 'pointermove', x + deltaX * step, y + deltaY * step)
          cy.get(selector).should('have.attr', 'aria-valuenow', String(size - 100 * step))
        }
        cy.get('[data-frame-id]').should($frame => expect($frame[0].getBoundingClientRect()[edge], `${edge} edge while dragging`).to.be.closeTo(start - 100, 1))
        pointer(cy.document(), 'pointerup', x + deltaX, y + deltaY)
      })
    }
    // Released viewport leaves no extra scrollable space behind.
    cy.get('.histoire-single-variant').should(($surface) => {
      const shell = $surface[0].querySelector('.histoire-single-frame-shell')
      expect($surface[0].scrollWidth).to.equal(shell.offsetWidth)
      expect($surface[0].scrollHeight).to.equal(shell.offsetHeight)
    })
  })
})
