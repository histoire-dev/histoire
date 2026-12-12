/// <reference types="cypress" />

import { visitWithShellState } from '../../../cypress/workbench-actions.js'

const canvas = '[aria-label="Story canvas"]'
const codegen = '/story/src-components-codegen-story-vue?variantId=html'
const matrix = '/story/src-components-workbenchmatrix-story-vue?variantId=default&arrange=matrix&rows=enabled&cols=emphasized'

/** Known saved shell and canvas state makes each test independent of prior ones. */
function visitCanvas(path = codegen, zoom = 'fit') {
  cy.viewport(1600, 1000)
  visitWithShellState(path, { pane: 'stories', panelOpen: true, inspectorOpen: true, panelWidth: 280, inspectorWidth: 344 }, {
    onBeforeLoad(window) {
      window.localStorage.setItem('_histoire-ui-canvas', JSON.stringify({ version: 3, zoomByArrange: { grid: zoom }, tool: 'select', frameBackground: 'transparent' }))
      window.localStorage.setItem('_histoire-sandbox-settings-v3', JSON.stringify({ responsiveWidth: 431, responsiveHeight: 640, rotate: false }))
    },
  })
  cy.get(`${canvas} .histoire-canvas-header`).should('be.visible')
  cy.get(`${canvas} .histoire-canvas-header .histoire-canvas-status`).should('be.visible')
  cy.get(`${canvas} iframe`).should('exist')
}

/** Public menu action exercises the same transform as its keyboard shortcut. */
function zoomAction(label) {
  cy.get('button[aria-label="Zoom level"]').click()
  cy.contains('[role="dialog"][aria-label="Zoom level"] button', label).click()
}

/** Read persisted numeric or automatic canvas zoom without coupling assertions to menu labels. */
function storedCanvasZoom(window, arrangement = 'grid') {
  return JSON.parse(window.localStorage.getItem('_histoire-ui-canvas')).zoomByArrange[arrangement]
}

/** Selected frame is rendered and visible; geometry is left to visual review. */
function assertSelectedVisible() {
  cy.get('.histoire-canvas-frame.is-selected').should('be.visible')
}

describe('canvas zoom and fit', () => {
  for (const initialArrangement of ['grid', 'list']) {
    it(`fits story-only List navigation from initial ${initialArrangement}`, () => {
      visitCanvas(`/story/src-components-workbenchmatrix-story-vue?variantId&arrange=${initialArrangement}`)
      if (initialArrangement === 'grid') {
        cy.location('search').should('not.include', 'variantId=default')
        cy.get('button[aria-label="List"]').click()
      }
      cy.location('search').should('include', 'variantId=default')
      cy.get('button[aria-label="Zoom level"]').should('contain', 'Selection')
      assertSelectedVisible()
      cy.get('[aria-label="Story tree"] .vue-recycle-scroller').scrollTo('bottom')
      cy.contains('[data-test-id="story-list-variant"]', /^Alternate$/).click()
      cy.location('search').should('include', 'variantId=alternate')
      assertSelectedVisible()
    })
  }

  it('hides editor actions for generated Tailwind story and keeps List navigation', () => {
    visitCanvas('/story/tailwind?variantId=background-color')
    cy.get(`${canvas} .histoire-canvas-file`).should('not.exist')
    cy.get('[aria-label="Expand source"]').click()
    cy.get('[aria-label="Open source in editor"]').should('not.exist')
    cy.get(`${canvas} [data-frame-id]`).first().rightclick('center', { force: true })
    cy.contains('[role="menuitem"] span', /^Open in editor$/).should('not.exist')
    cy.get('body').type('{esc}')
    cy.get('[aria-label="Workbench"] [aria-label="Search"]').focus().trigger('keydown', { eventConstructor: 'KeyboardEvent', key: 'k', code: 'KeyK', ctrlKey: true })
    cy.get('[aria-label="Search stories, docs and props"]').should('be.focused').type('Open file')
    cy.contains('[data-test-id="search-modal"] button', /^Open file in editor$/).should('not.exist')
    cy.get('[aria-label="Search stories, docs and props"]').type('{esc}')
    cy.get('button[aria-label="List"]').click()
    cy.location('search').should('include', 'variantId=background-color')
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Selection')
    assertSelectedVisible()
  })

  it('preserves saved 67% zoom and zooms to selection', () => {
    visitCanvas(codegen, 0.67)
    cy.get(`${canvas} .histoire-canvas-file`).should('exist')
    cy.request({ url: '/__histoire/local/descriptor.json', failOnStatusCode: false }).then((response) => {
      if (response.status !== 200 || response.body.mode !== 'dev') return
      cy.get(`${canvas} [data-frame-id]`).first().rightclick('center', { force: true })
      cy.contains('[role="menuitem"] span', /^Open in editor$/).should('exist')
      cy.get('body').type('{esc}')
    })
    cy.get('button[aria-label="Zoom level"]').should('contain', '67%')
    assertSelectedVisible()
    zoomAction('Zoom to selection')
    assertSelectedVisible()
  })

  it('fits selected Story variant after double-clicking its tree row', () => {
    const target = JSON.stringify(['src-components-codegen-story-vue', 'props'])
    visitCanvas(codegen, 0.67)
    cy.contains('[data-test-id="story-list-variant"]', /^props$/).dblclick()
    cy.location('search').should('include', 'variantId=props')
    cy.window().should((window) => {
      expect(storedCanvasZoom(window), 'double-click stores fitted numeric zoom').to.be.a('number')
    })
    cy.get(`${canvas} [data-frame-id='${target}']`).should('be.visible')
  })

  it('scrolls a revealed canvas variant into the Stories tree', () => {
    const storyId = 'src-components-workbenchmatrix-story-vue'
    const variantId = 'alternate'
    const rowKey = JSON.stringify(['variant', storyId, variantId])
    const frameKey = JSON.stringify([storyId, variantId])
    visitCanvas(`/story/${storyId}?variantId=default&arrange=grid`)
    cy.viewport(1200, 700)
    cy.get('.stories-tree .vue-recycle-scroller').should(($scroller) => {
      const viewport = $scroller[0].getBoundingClientRect()
      const row = [...$scroller[0].querySelectorAll('[data-tree-key]')].find(element => element.getAttribute('data-tree-key') === rowKey)
      const bounds = row?.getBoundingClientRect()
      const visible = Boolean(bounds && bounds.top >= viewport.top && bounds.bottom <= viewport.bottom)
      expect(visible, 'target variant starts outside the Stories viewport').to.equal(false)
    })
    cy.get(canvas).find('[data-frame-id]').filter((_, element) => element.getAttribute('data-frame-id') === frameKey).rightclick('center', { force: true })
    cy.contains('[role="menuitem"]', /^Reveal in tree$/).click()
    cy.get('.stories-tree .vue-recycle-scroller').should(($scroller) => {
      const viewport = $scroller[0].getBoundingClientRect()
      const row = [...$scroller[0].querySelectorAll('[data-tree-key]')].find(element => element.getAttribute('data-tree-key') === rowKey)
      expect(row, 'exact variant row').to.not.equal(null)
      if (!row) return
      const bounds = row.getBoundingClientRect()
      expect(bounds.top, 'row top within Stories viewport').to.be.at.least(viewport.top)
      expect(bounds.bottom, 'row bottom within Stories viewport').to.be.at.most(viewport.bottom)
    })
    cy.location('search').should('include', `variantId=${variantId}`)
  })

  it('defaults List to selection fit and follows later selection', () => {
    visitCanvas(matrix.replace('&arrange=matrix', ''))
    cy.get('button[aria-label="List"]').click()
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Selection')
    assertSelectedVisible()
    cy.window().should((window) => {
      expect(storedCanvasZoom(window, 'list'), 'List stores selection-fit mode').to.equal('selection')
    })
    // Selection fit virtualizes the next canvas row; select through story navigation.
    cy.get('[aria-label="Story tree"] .vue-recycle-scroller').scrollTo('bottom')
    cy.contains('[data-test-id="story-list-variant"]', /^Alternate$/).click()
    cy.location('search').should('include', 'variantId=alternate')
    cy.window().should((window) => {
      expect(storedCanvasZoom(window, 'list'), 'later List selection retains mode').to.equal('selection')
    })
    assertSelectedVisible()
  })

  it('remembers explicit numeric and canvas Fit choices for List', () => {
    visitCanvas(`${matrix.replace('&arrange=matrix', '')}&arrange=list`)
    assertSelectedVisible()
    zoomAction('50%')
    cy.get('button[aria-label="Grid"]').click()
    cy.get('button[aria-label="List"]').click()
    cy.window().should((window) => {
      expect(storedCanvasZoom(window, 'list')).to.equal(0.5)
    })
    zoomAction('Fit to canvas')
    cy.contains('.histoire-frame-label', /^Alternate$/).click({ force: true })
    cy.location('search').should('include', 'variantId=alternate')
    cy.get('button[aria-label="Grid"]').click()
    cy.get('button[aria-label="List"]').click()
    cy.window().should((window) => {
      expect(storedCanvasZoom(window, 'list')).to.equal('fit')
    })
    cy.reload()
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Fit')
    zoomAction('Zoom to selection')
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Selection')
    assertSelectedVisible()
  })

  for (const arrange of ['grid', 'list']) {
    it(`supports explicit canvas fit and selection zoom in ${arrange}`, () => {
      // Eleven Code gen rows exceed minimum 10% zoom in List; two-row fixture can fit.
      const path = arrange === 'grid' ? codegen : matrix.replace('&arrange=matrix', '')
      visitCanvas(`${path}&arrange=${arrange}`)
      zoomAction('Fit to canvas')
      cy.get('button[aria-label="Zoom level"]').should('contain', 'Fit')
      zoomAction('Zoom to selection')
      // Grid fits once and saves the scale. List keeps following the selection.
      if (arrange === 'grid') {
        cy.window().should((window) => {
          expect(storedCanvasZoom(window)).to.be.a('number').and.be.greaterThan(0)
        }).then((window) => {
          const percent = Math.round(storedCanvasZoom(window) * 100)
          cy.get('button[aria-label="Zoom level"]').should('contain', `${percent}%`)
        })
      }
      else {
        cy.get('button[aria-label="Zoom level"]').should('contain', 'Selection')
      }
      assertSelectedVisible()
    })
  }

  it('fits Matrix on every entry between its fixed controls and footer', () => {
    visitCanvas(matrix.replace('&arrange=matrix', '&arrange=grid'), 1.77)
    cy.get('[aria-label="Props matrix"]').should('not.be.disabled').click()
    // Axes arrive after runtime readiness; iframe existence alone does not imply ready cells.
    cy.get('.histoire-matrix-cell', { timeout: 20000 }).should('have.length', 4)
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Fit')
    zoomAction('200%')
    cy.get('button[aria-label="Zoom level"]').should('contain', '200%')
    cy.get('[aria-label="Grid"]').click()
    cy.get('button[aria-label="Zoom level"]').should('contain', '177%')
    cy.get('[aria-label="Props matrix"]').click()
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Fit')
    zoomAction('200%')
    cy.reload()
    cy.get('.histoire-matrix-cell', { timeout: 20000 }).should('have.length', 4)
    cy.get('button[aria-label="Zoom level"]').should('contain', 'Fit')
  })

  it('keeps Fit transform stable when Space or middle mouse changes temporary hint', () => {
    visitCanvas()
    cy.get('.histoire-canvas-frame.is-selected').then(($frame) => {
      const before = $frame[0].getBoundingClientRect()
      cy.get(canvas).focus().trigger('keydown', { eventConstructor: 'KeyboardEvent', key: ' ', code: 'Space', force: true })
      cy.get('.histoire-canvas-hint').should('be.visible')
      cy.get('.histoire-canvas-frame.is-selected').should(($current) => {
        const after = $current[0].getBoundingClientRect()
        expect(after.x).to.be.closeTo(before.x, 0.1)
        expect(after.y).to.be.closeTo(before.y, 0.1)
        expect(after.width).to.be.closeTo(before.width, 0.1)
      })
      cy.get(canvas).trigger('keyup', { eventConstructor: 'KeyboardEvent', key: ' ', code: 'Space', force: true })
      cy.get(canvas).trigger('pointerdown', { eventConstructor: 'PointerEvent', pointerId: 43, button: 1, clientX: before.x, clientY: before.y, force: true })
      cy.get('.histoire-canvas-hint').should('be.visible')
      cy.get('.histoire-canvas-frame.is-selected').should(($current) => {
        const after = $current[0].getBoundingClientRect()
        expect(after.y).to.be.closeTo(before.y, 0.1)
        expect(after.width).to.be.closeTo(before.width, 0.1)
      })
      cy.get(canvas).trigger('pointerup', { eventConstructor: 'PointerEvent', pointerId: 43, button: 1, force: true })
    })
  })
})
