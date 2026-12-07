import type { FrameInspection, FrameInspectionCall, FrameRef } from '@histoire/plugin-kit'
import type { HistoireInspectionCapabilities, HistoireInspectionOptions, HistoireInspectionOwner } from '@histoire/protocol'
import type { HistoireSession } from '@histoire/sdk'
import type { FrameSession } from './frame-context.js'
import { HistoireSdkError } from '@histoire/protocol'
import { getHistoireSessionDescriptor } from '@histoire/sdk/internal'

/** Inputs of the inspection handle of one frame context. */
export interface FrameInspectionOptions {
  /** Frame the handle is bound to. */
  frame: FrameRef
  /** Exact session owning the frame; it must expose `inspect` for a handle to exist. */
  session: FrameSession
  /** Canonical source session whose grants cap the frame's own. */
  source: Pick<HistoireSession, 'getSnapshot'>
  /** Lifetime of the frame context. */
  signal: AbortSignal
}

/**
 * Inspection handle of one frame, or `undefined` when its session has no `inspect` surface.
 * Every call recomputes the exact document owner from the frame's current snapshot and the
 * canonical source, so it never reads a replaced document, another variant or a stale source.
 * @param options Frame, sessions and lifetime.
 */
export function createFrameInspection(options: FrameInspectionOptions): FrameInspection | undefined {
  const inspect = options.session.inspect
  if (!inspect) return undefined
  const { frame, session, source, signal } = options

  /** Exact owner of the frame's ready document, only while canonical source and selection agree. */
  function owner(): HistoireInspectionOwner | undefined {
    if (signal.aborted) return undefined
    const snapshot = session.getSnapshot()
    const selected = snapshot.selection
    const origin = snapshot.source
    if (snapshot.status !== 'ready' || snapshot.stale || snapshot.runtime.status !== 'ready' || !snapshot.runtime.runtimeId || !origin || !selected?.variantId) return undefined
    if (selected.storyId !== frame.target.storyId || selected.variantId !== frame.target.variantId) return undefined
    const root = source.getSnapshot()
    if (root.status !== 'ready' || root.stale || root.source?.sourceId !== origin.sourceId || root.source?.epoch !== origin.epoch || root.source?.revision !== origin.revision
      || root.selection?.storyId !== selected.storyId || root.selection?.variantId !== selected.variantId) {
      return undefined
    }
    return { sourceId: origin.sourceId, epoch: origin.epoch, revision: origin.revision, runtimeId: snapshot.runtime.runtimeId, target: { storyId: selected.storyId, variantId: selected.variantId } }
  }

  /**
   * Whether canonical source and this frame's runtime both grant `capability`.
   * @param capability Inspection capability name.
   */
  function granted(capability: keyof HistoireInspectionCapabilities): boolean {
    try {
      return Boolean(owner())
        && getHistoireSessionDescriptor(source as HistoireSession).inspection?.[capability]?.available === true
        && session.getSnapshot().inspection?.[capability]?.available === true
    }
    catch {
      // A disconnected source grants nothing.
      return false
    }
  }

  /**
   * Runs one operation with the frame's target, owner and lifetime bound.
   * @param capability Capability the operation needs.
   * @param call Receives the bound options and returns the pending result.
   * @param extra Caller options; only cancellation is honored.
   */
  function run<T>(capability: keyof HistoireInspectionCapabilities, call: (bound: HistoireInspectionOptions) => Promise<T>, extra?: FrameInspectionCall): Promise<T> {
    const current = owner()
    if (!current) return Promise.reject(new HistoireSdkError('RUNTIME_CHANGED', 'The frame has no ready document to inspect'))
    if (!granted(capability)) return Promise.reject(new HistoireSdkError('CAPABILITY_UNAVAILABLE', `Inspection "${capability}" is not available for this frame`))
    return call({ target: current.target, expectedOwner: current, signal: extra?.signal ? AbortSignal.any([signal, extra.signal]) : signal })
  }

  return Object.freeze({
    signal,
    get owner() {
      return owner()
    },
    granted,
    variant: (extra = {}) => run('variant', bound => inspect.variant(bound), extra),
    dom: ({ signal: _own, ...rest } = {}) => run('dom', bound => inspect.dom({ ...rest, ...bound }), { signal: _own }),
    components: ({ signal: _own, ...rest } = {}) => run('components', bound => inspect.components({ ...rest, ...bound }), { signal: _own }),
    component: ({ signal: _own, ...rest }) => run('componentDetails', bound => inspect.component({ ...rest, ...bound }), { signal: _own }),
    accessibility: ({ signal: _own, ...rest } = {}) => run('accessibilityAudit', bound => inspect.accessibility({ ...rest, ...bound }), { signal: _own }),
    pick: ({ signal: _own, ...rest }) => run('pick', bound => inspect.pick({ ...rest, ...bound }), { signal: _own }),
    highlightLease: ({ signal: _own, ...rest }) => run('highlightLease', bound => inspect.highlightLease({ ...rest, ...bound } as Parameters<typeof inspect.highlightLease>[0]), { signal: _own }),
    async clearHighlight(lease, extra) {
      // Not tied to the frame lifetime: clearing must still reach the document that drew the overlay
      // after the frame context retired. The lease's own owner guards against a replaced document.
      await inspect.clearHighlight({ target: lease.owner.target, expectedOwner: lease.owner, leaseId: lease.leaseId, ...(extra?.signal ? { signal: extra.signal } : {}) })
    },
  } satisfies FrameInspection)
}
