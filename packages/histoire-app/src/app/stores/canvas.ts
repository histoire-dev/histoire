import type { HistoireStoryFrame } from '@histoire/protocol'
import type { CanvasFrameLayout } from '../components/canvas/frame-layout.js'
import type { CanvasMeasureState } from '../components/canvas/measure-controller.js'
import type { CanvasPoint, CanvasSize } from '../components/canvas/pan/usePanZoom.js'
import type { SingleViewportState } from '../components/canvas/single-viewport.js'
import type { SingleZoomListener } from '../components/canvas/single-zoom.js'
import type { CanvasBackground } from '../util/background.js'
import type { CanvasArrangement } from './canvas-arrangement.js'
import type { CanvasContentInsets, CanvasFitTarget, CanvasPreferences, CanvasStorage, CanvasViewSnapshot, CanvasZoom } from './canvas-types.js'
import { computed, reactive, type Ref, ref } from 'vue'
import { createCanvasContentSizes } from '../components/canvas/content-sizes.js'
import { canvasContentRect, clampZoom, fitCanvasTarget, zoomAroundPoint } from '../components/canvas/pan/usePanZoom.js'
import { fitSingleViewport } from '../components/canvas/single-zoom.js'
import { arrangementZoom, readCanvasPreferences, saveCanvasPreferences } from './canvas-preferences.js'

export type { CanvasArrangement } from './canvas-arrangement.js'
export { getCanvasStorage } from './canvas-preferences.js'
export type { BuiltinCanvasTool, CanvasContentInsets, CanvasFitTarget, CanvasPreferences, CanvasStorage, CanvasTool, CanvasViewSnapshot, CanvasZoom, CanvasZoomByArrange } from './canvas-types.js'

/** Create independent canvas state; nearest shell provides instance to its tools. */
export function createCanvasStore(options: {
  /** Browser persistence for toolbar and canvas preferences. */
  storage?: CanvasStorage
  /** Workbench-owned Single viewport sizing intent. */
  singleViewport?: SingleViewportState
  /** Workbench-owned Auto fit preference that survives canvas remounts. */
  autoFitPreference?: Ref<boolean | undefined>
  /** Authored size of the active story when From code applies. */
  frameSizeFromCode?: () => Pick<HistoireStoryFrame, 'width' | 'height'> | undefined
} = {}) {
  const preferences = readCanvasPreferences(options.storage)
  const autoFitPreference = options.autoFitPreference ?? ref<boolean>()
  autoFitPreference.value ??= preferences.autoFitContent
  const frameSizeFromCode = computed(() => options.frameSizeFromCode?.())
  const state = reactive({
    ...preferences,
    frameSizeFromCode,
    autoFitContent: computed(() => autoFitPreference.value === true && !frameSizeFromCode.value),
    singleViewport: options.singleViewport ?? { mode: 'responsive' as const },
    singleViewportSize: { width: 1, height: 1 },
    singleViewportDraft: null as CanvasSize | null,
    arrangement: 'grid' as CanvasArrangement,
    zoom: arrangementZoom(preferences.zoomByArrange, 'grid'),
    effectiveZoom: typeof preferences.zoomByArrange.grid === 'number' ? preferences.zoomByArrange.grid : 1,
    panOffset: { x: 32, y: 32 },
    selectedFrame: null as string | null,
    viewport: { width: 0, height: 0 },
    bounds: { x: 0, y: 0, width: 0, height: 0 },
    inspectorWidth: 0,
    contentInsets: { topInset: 0, bottomInset: 0 },
    frameBackgrounds: {} as Record<string, CanvasBackground>,
    panning: false,
    measure: null as CanvasMeasureState | null,
  })
  let selectionBounds: CanvasFitTarget | undefined
  // Absent while the active view has no layout (plugin views may opt out of fitting).
  let fitBounds: CanvasFitTarget | undefined = state.bounds
  let singleArea: CanvasSize = { width: 0, height: 0 }
  /** Story gutter around the Single variant; Fit keeps it in view. */
  let singlePadding = 0
  const singleZoomListeners = new Set<SingleZoomListener>()
  /** Notify native scroll ownership before replacing the rendered scale. */
  function applySingleZoom(zoom: number, point?: CanvasPoint, fit = false) {
    state.effectiveZoom = zoom
    singleZoomListeners.forEach(listener => listener(zoom, point, fit))
  }
  /** Share unobstructed geometry between fitting, zoom anchors and selection reveal. */
  function contentRect() {
    return canvasContentRect(state.viewport, { inspectorWidth: state.inspectorWidth, ...state.contentInsets })
  }
  /** Persist only contract preferences; failures leave usable current-session state. */
  const save = () => saveCanvasPreferences(options.storage, {
    zoomByArrange: state.zoomByArrange,
    tool: state.tool,
    frameBackground: state.frameBackground,
    autoFitContent: autoFitPreference.value === true,
  })
  /** Updates active arrangement preference without mutating another view's scale. */
  function setActiveZoom(zoom: CanvasZoom) {
    state.zoom = zoom
    state.zoomByArrange[state.arrangement] = zoom
  }
  /** Restore remembered zoom except Matrix, which opens at 100% before measuring new geometry. */
  function setArrangement(arrangement: CanvasArrangement) {
    if (state.arrangement === arrangement) return
    state.arrangement = arrangement
    selectionBounds = undefined
    if (arrangement === 'matrix') return resetZoom()
    const zoom = arrangementZoom(state.zoomByArrange, arrangement)
    state.zoom = zoom
    if (typeof zoom === 'number') state.effectiveZoom = zoom
    else if (arrangement === 'single') fit()
    save()
  }
  /** Recompute transform when fit is selected or geometry changes. */
  function fit() {
    setActiveZoom('fit')
    if (state.arrangement === 'single') {
      if (singleArea.width && singleArea.height) applySingleZoom(fitSingleViewport(singleArea, { width: state.singleViewportSize.width + singlePadding * 2, height: state.singleViewportSize.height + singlePadding * 2 }), undefined, true)
      return save()
    }
    // Setup runs before ResizeObserver measures; fitting an empty viewport would lock at 10%.
    const transform = fitBounds && frameTransform(fitBounds)
    if (!transform) return save()
    // Static bounds converge through reactive relayout, so a dead band stops it early. Zoom-dependent
    // bounds are already solved at a fixed point; applying them exactly keeps screen-space chrome in view.
    applyTransform(transform, typeof fitBounds === 'function' ? undefined : 0.0001)
    save()
  }
  /** Switch zoom around current visible point rather than jumping canvas origin. */
  function setZoom(value: number | 'fit', point?: CanvasPoint) {
    if (value === 'fit') return fit()
    if (state.arrangement === 'single') {
      const zoom = clampZoom(value)
      setActiveZoom(zoom)
      applySingleZoom(zoom, point)
      return save()
    }
    const content = contentRect()
    const transform = zoomAroundPoint(state.effectiveZoom, value, state.panOffset, point ?? { x: content.x + content.width / 2, y: content.y + content.height / 2 })
    setActiveZoom(transform.zoom)
    state.effectiveZoom = transform.zoom
    state.panOffset = transform.offset
    save()
  }
  /** Publish unscaled Single geometry; numeric zoom stays fixed during resizing. */
  function setSingleGeometry(area: CanvasSize, size: CanvasSize, padding = 0) {
    singleArea = area
    singlePadding = padding
    state.singleViewportSize = size
    if (state.arrangement === 'single' && state.zoom === 'fit') fit()
  }
  /** Geometry comes from canvas adapter, never transformed DOM dimensions; bounds may depend on zoom. Without bounds, Fit keeps the camera. */
  function setGeometry(viewport: CanvasSize, bounds: CanvasFitTarget | undefined, inspectorWidth = 0, insets: CanvasContentInsets = {}, selectedBounds?: CanvasFitTarget, variantCount = 1) {
    // Every measurement replaces ownership; an absent selection retires old frame bounds.
    selectionBounds = selectedBounds
    const nextInsets = { topInset: Math.max(0, insets.topInset ?? 0), bottomInset: Math.max(0, insets.bottomInset ?? 0) }
    // Moving between arrangements moves their content origin while keeping explicit zoom and pan.
    if (state.arrangement !== 'single' && typeof state.zoom === 'number' && nextInsets.topInset !== state.contentInsets.topInset) state.panOffset = { x: state.panOffset.x, y: state.panOffset.y + nextInsets.topInset - state.contentInsets.topInset }
    state.viewport = viewport
    fitBounds = bounds
    state.bounds = typeof bounds === 'function' ? bounds(state.effectiveZoom) : bounds ?? { x: 0, y: 0, width: 0, height: 0 }
    state.inspectorWidth = inspectorWidth
    state.contentInsets = nextInsets
    if (state.zoomByArrange[state.arrangement] === undefined && bounds) {
      const area = contentRect()
      if (!area.width || !area.height) return
      const target = state.arrangement === 'list' && selectedBounds ? selectedBounds : bounds
      const rect = target === bounds && state.effectiveZoom === 1 ? state.bounds : typeof target === 'function' ? target(1) : target
      const overflow = rect.width > area.width || rect.height > area.height
      const fitGrid = state.arrangement === 'grid' && variantCount > 1 && overflow
      state.zoom = fitGrid ? 'fit' : 1
      applyTransform(fitGrid
        ? frameTransform(bounds)!
        : {
            zoom: 1,
            offset: { x: area.x + (area.width - rect.width) / 2 - rect.x, y: area.y + (area.height - rect.height) / 2 - rect.y },
          })
    }
    else if (state.zoom === 'fit') {
      fit()
    }
    else if (state.zoom === 'selection') {
      fitSelection()
    }
    else {
      state.effectiveZoom = state.zoom
    }
  }
  /** Shift canvas without changing selected variant. */
  function panBy(delta: CanvasPoint) {
    setPanOffset({ x: state.panOffset.x + delta.x, y: state.panOffset.y + delta.y })
  }
  /** Update drag-owned translation while retaining the active arrangement's effective scale. */
  function setPanOffset(offset: CanvasPoint) {
    if (state.arrangement === 'single') return
    state.panOffset = offset
    const changed = state.zoomByArrange[state.arrangement] !== state.effectiveZoom
    setActiveZoom(state.effectiveZoom)
    if (changed) save()
  }
  /** Capture view state without geometry, selection, tool, or frame preferences. */
  function snapshotView(arrangement = state.arrangement): CanvasViewSnapshot {
    return { arrangement, zoomByArrange: { ...state.zoomByArrange }, panOffset: { ...state.panOffset } }
  }
  /** Restore detached view state; Matrix opens at 100% and awaits destination geometry. */
  function restoreView(snapshot: CanvasViewSnapshot) {
    state.zoomByArrange = { ...snapshot.zoomByArrange }
    state.arrangement = snapshot.arrangement
    state.zoom = arrangementZoom(state.zoomByArrange, snapshot.arrangement)
    selectionBounds = undefined
    if (state.arrangement === 'matrix') resetZoom()
    if (typeof state.zoom === 'number') {
      if (state.arrangement === 'single') applySingleZoom(state.zoom)
      else state.effectiveZoom = state.zoom
    }
    else if (state.arrangement === 'single') {
      fit()
    }
    state.panOffset = { ...snapshot.panOffset }
  }
  /** Reveal logical frame bounds without changing canonical frame selection. */
  function revealFrame(frame: CanvasFrameLayout) {
    if (state.arrangement === 'single') return
    const content = contentRect()
    if (!content.width || !content.height) return
    const zoom = state.effectiveZoom
    const left = frame.x * zoom + state.panOffset.x
    const top = frame.y * zoom + state.panOffset.y
    const leftLimit = content.x + 24
    const rightLimit = content.x + content.width - 24
    const topLimit = content.y + 24
    const bottomLimit = content.y + content.height - 24
    // Oversized previews cannot show both edges; keep labels and leading content visible.
    const dx = frame.width * zoom > rightLimit - leftLimit || left < leftLimit ? leftLimit - left : left + frame.width * zoom > rightLimit ? rightLimit - left - frame.width * zoom : 0
    const dy = frame.height * zoom > bottomLimit - topLimit || top < topLimit ? topLimit - top : top + frame.height * zoom > bottomLimit ? bottomLimit - top - frame.height * zoom : 0
    // Automatic selection visibility must not turn the user's Fit preference into numeric zoom.
    if (dx || dy) state.panOffset = { x: state.panOffset.x + dx, y: state.panOffset.y + dy }
  }
  /** Synchronize selected frame identity without moving the canvas. */
  function selectFrame(frame: CanvasFrameLayout) {
    state.selectedFrame = frame.id
  }
  /** Bring URL-selected frame into unobstructed canvas area. */
  function focusFrame(frame: CanvasFrameLayout) {
    selectFrame(frame)
    // Default geometry already centers the selection, including oversized frames.
    if (state.zoomByArrange[state.arrangement] !== undefined) revealFrame(frame)
  }
  /** Apply converged transforms only when values change, avoiding reactive layout feedback. */
  function applyTransform(transform: ReturnType<typeof fitCanvasTarget>, zoomTolerance = 0.000001) {
    if (Math.abs(state.effectiveZoom - transform.zoom) > zoomTolerance) state.effectiveZoom = transform.zoom
    if (Math.abs(state.panOffset.x - transform.offset.x) > 0.000001 || Math.abs(state.panOffset.y - transform.offset.y) > 0.000001) state.panOffset = transform.offset
  }
  /** Resolve fixed-pixel frame chrome with one shared iterative fit solver. */
  function frameTransform(frame: CanvasFitTarget) {
    const content = contentRect()
    if (!content.width || !content.height) return
    const options = { padding: 32, inspectorWidth: state.inspectorWidth, ...state.contentInsets }
    return fitCanvasTarget(frame, state.viewport, options, state.effectiveZoom)
  }
  /** Refit the measured selection without replacing its persistent mode. */
  function fitSelection() {
    const transform = selectionBounds && frameTransform(selectionBounds)
    if (transform) applyTransform(transform)
    save()
  }
  /** Fit one frame once and remember the resulting numeric scale. */
  function zoomToFrame(frame: CanvasFitTarget) {
    if (state.arrangement === 'single') return fit()
    const transform = frameTransform(frame)
    if (!transform) return
    setActiveZoom(transform.zoom)
    applyTransform(transform)
    save()
  }
  /** List follows selection; other arrangements keep their one-time frame fit. */
  function zoomToSelection(frame: CanvasFitTarget) {
    if (state.arrangement !== 'list') return zoomToFrame(frame)
    selectionBounds = frame
    setActiveZoom('selection')
    fitSelection()
  }
  /** Let destination geometry center the new story without reusing outgoing bounds. */
  function resetZoom() {
    selectionBounds = undefined
    delete state.zoomByArrange[state.arrangement]
    state.zoom = 1
    state.effectiveZoom = 1
    save()
  }
  return Object.assign(state, { setZoom, setArrangement, fit, resetZoom, setGeometry, setSingleGeometry, panBy, setPanOffset, snapshotView, restoreView, revealFrame, selectFrame, focusFrame, zoomToFrame, zoomToSelection, contentSizes: createCanvasContentSizes(),
    /** Select sizing without modifying manual dimensions or camera intent. */
    setAutoFitContent(value: boolean) {
      autoFitPreference.value = value
      save()
    },
    /** Switch Single sizing intent and retire any transient direct-resize draft. */
    setSingleViewportMode(mode: SingleViewportState['mode']) {
      state.singleViewport.mode = mode
      state.singleViewportDraft = null
    },
    /** Publish or clear transient physical dimensions during direct resizing. */
    setSingleViewportDraft(size: CanvasSize | null) {
      state.singleViewportDraft = size ? { ...size } : null
    },
    /** Subscribe one mounted native scroll owner; cleanup retires its captured element. */
    onSingleZoom(listener: SingleZoomListener): () => void {
      singleZoomListeners.add(listener)
      return () => {
        singleZoomListeners.delete(listener)
      }
    },
    /** Choose persistent pointer mode. */
    setTool(tool: CanvasPreferences['tool']) {
      state.tool = tool
      save()
    },
    /** Update shared frame background preference. */
    setBackground(background: string) {
      state.frameBackground = background
      save()
    },
    /** Keep selected-only backgrounds independent of project preview settings. */
    setFrameBackground(id: string, backgroundColor: string, checkerboard = false, checkerboardTheme: CanvasBackground['checkerboardTheme'] = 'light') { state.frameBackgrounds[id] = { backgroundColor, checkerboard, checkerboardTheme } } })
}

/** Injectable canvas backing inferred from constructor. */
export type CanvasStore = ReturnType<typeof createCanvasStore>
