import type { HistoireAccessibilityInspection, HistoireComponentInspection, HistoireComponentTreeInspection, HistoireDomInspection, HistoireDomInspectionOptions, HistoireHighlightLease, HistoireInspection, HistoireInspectionCapabilities, HistoireInspectionOptions, HistoireInspectionOwner, HistoireInspectionPick, HistoireReadonly, HistoireSnapshot, HistoireTarget, HistoireVariantInspection } from '@histoire/protocol'
import type { Disposer } from './common.js'
import type { CanvasService, CatalogService, DevEventService, NavigationService, TestsService } from './services.js'

/**
 * Optional services a host may provide. A missing capability means the matching
 * context property is absent; accessing it never throws.
 */
export type WorkbenchCapability =
  | 'catalog'
  | 'navigation'
  | 'devEvents'
  | 'canvas'
  | 'frames'
  | 'preferences'
  | 'tests'

/** Where the workbench reads stories from. */
export interface WorkbenchSource {
  /** Live dev server, static book, or remote embedded source. */
  readonly mode: 'dev' | 'static' | 'remote'
}

/** Current selection of the owning workbench. */
export interface WorkbenchSelection {
  /** Selected story/variant, or `null` when nothing is selected. */
  readonly target: HistoireTarget | null
}

/** Root-scoped context; surfaces receive narrower scopes extending it. */
export interface WorkbenchContext {
  /** Services the host provides in this workbench. */
  readonly capabilities: ReadonlySet<WorkbenchCapability>
  /** Story source description. */
  readonly source: WorkbenchSource
  /** SDK-backed readonly catalog. */
  readonly catalog: CatalogService
  /** Current selection snapshot. */
  readonly selection: WorkbenchSelection
  /** Tabs, panes, settings, canvas views and story navigation. */
  readonly navigation: NavigationService
  /** Present only with a compatible dev transport. */
  readonly devEvents?: DevEventService
  /** Present only where the host runs project tests (dev server). */
  readonly tests?: TestsService
  /** Notified after any context value changes; read fresh values from the context. */
  subscribe: (listener: () => void) => Disposer
}

/** Identity of one rendered story frame; two frames of one variant have distinct keys. */
export interface FrameRef {
  /** Unique frame key within the owning workbench. */
  readonly key: string
  /** Variant rendered by the frame. */
  readonly target: HistoireTarget
}

/** Readonly runtime state and settings of exactly one frame. */
export interface FrameRuntimeView {
  /** Latest coherent snapshot of the frame's session. */
  getSnapshot: () => HistoireReadonly<HistoireSnapshot>
  /** Observes future snapshots of this frame only. */
  subscribe: (listener: (snapshot: HistoireReadonly<HistoireSnapshot>) => void) => Disposer
}

/** Options every {@link FrameInspection} call accepts; the frame binds target, owner and lifetime itself. */
export interface FrameInspectionCall {
  /** Cancels this call only; the frame's own lifetime always cancels it too. */
  signal?: AbortSignal
}

/** Drops the fields a {@link FrameInspection} binds to its frame from an inspection option type. */
type BoundOptions<O> = Omit<O, 'target' | 'expectedOwner' | 'correlationId' | 'signal'> & FrameInspectionCall

/**
 * Live inspection of exactly one frame's rendered document. It is the public `inspect` surface
 * of that frame's session with the target, the expected document owner and the frame lifetime
 * already bound, so a call can never read another frame, a replaced document or a retired
 * frame. Calls reject with `RUNTIME_CHANGED` (frame gone or document replaced) or
 * `CAPABILITY_UNAVAILABLE` (not {@link FrameInspection.granted}).
 */
export interface FrameInspection {
  /** Aborts when the frame's context retires (selection or source change, frame removed). */
  readonly signal: AbortSignal
  /**
   * Identity of the document inspection currently reads: source, revision, runtime and target.
   * `undefined` while the frame has no ready document of the current source and selection.
   * Compare with `owner` of a result using `sameInspectionOwner` from `@histoire/protocol`.
   */
  readonly owner: HistoireInspectionOwner | undefined
  /**
   * Whether the source grants `capability` and this frame's runtime supports it right now.
   * Re-read after `FrameScopedContext.runtime` or context notifications.
   * @param capability Inspection capability name.
   */
  granted: (capability: keyof HistoireInspectionCapabilities) => boolean
  /** Getter-safe canonical state of the frame. */
  variant: (options?: BoundOptions<HistoireInspectionOptions>) => Promise<HistoireReadonly<HistoireVariantInspection>>
  /** Bounded subtree of the frame's document. */
  dom: (options?: BoundOptions<HistoireDomInspectionOptions>) => Promise<HistoireReadonly<HistoireDomInspection>>
  /** Bounded framework component tree. */
  components: (options?: BoundOptions<Parameters<HistoireInspection['components']>[0] & object>) => Promise<HistoireReadonly<HistoireComponentTreeInspection>>
  /** Getter-safe details of one component instance. */
  component: (options: BoundOptions<Parameters<HistoireInspection['component']>[0]>) => Promise<HistoireReadonly<HistoireComponentInspection>>
  /** Explicit accessibility audit of the frame. */
  accessibility: (options?: BoundOptions<Parameters<HistoireInspection['accessibility']>[0] & object>) => Promise<HistoireReadonly<HistoireAccessibilityInspection>>
  /** Hit-tests a point given in the frame document's CSS pixels. */
  pick: (options: BoundOptions<Parameters<HistoireInspection['pick']>[0]>) => Promise<HistoireReadonly<HistoireInspectionPick>>
  /** Draws a temporary overlay in the frame and returns its lease. */
  highlightLease: (options: BoundOptions<Parameters<HistoireInspection['highlightLease']>[0]>) => Promise<HistoireReadonly<HistoireHighlightLease>>
  /**
   * Clears a lease previously returned for this frame. It still reaches the document that drew
   * the overlay after the frame context retired, and is checked against the lease's own owner,
   * so a lease of a replaced document is cleared (or refused) by that document.
   * @param lease Lease to clear.
   * @param options Cancellation of this call.
   */
  clearHighlight: (lease: HistoireReadonly<HistoireHighlightLease>, options?: FrameInspectionCall) => Promise<void>
}

/** Context bound to one frame (inspector, frame menu, frame overlays). */
export interface FrameScopedContext extends WorkbenchContext {
  /** Frame this scope is bound to; stays fixed for the scope lifetime. */
  readonly frame: FrameRef
  /** Readonly runtime state/settings of exactly this frame. */
  readonly runtime: FrameRuntimeView
  /**
   * Live inspection of exactly this frame. Present only when the host's frame session supports
   * it; whether the project and the document allow each operation is `inspection.granted()`.
   */
  readonly inspection?: FrameInspection
}

/**
 * Context of one laid-out canvas frame, whether or not its document is live (frame header
 * badges). It has no runtime: frames outside the live budget still show their header.
 */
export interface FrameHeaderContext extends WorkbenchContext {
  /** Frame whose header is rendered. */
  readonly frame: FrameRef
}

/** Context bound to one canvas viewport (overlays, tools, custom views). */
export interface CanvasScopedContext extends WorkbenchContext {
  /** Geometry, coordinate transforms and frame leases of this canvas. */
  readonly canvas: CanvasService
}
