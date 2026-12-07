import type { FrameInspection, FrameScopedContext } from '@histoire/plugin-kit'
import type { HistoireAccessibilityInspection, HistoireComponentInspection, HistoireComponentTreeInspection, HistoireDomInspection, HistoireHighlightLease, HistoireInspectionCapabilities, HistoireReadonly, HistoireVariantInspection } from '@histoire/protocol'
import type { Ref } from 'vue'
import { HistoireSdkError, sameInspectionOwner } from '@histoire/protocol'
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'

/** Operations the panel can run, named for its status labels. */
type Operation = 'state' | 'DOM' | 'components' | 'component' | 'accessibility audit' | 'highlight'

/**
 * Readable failure text; the product word for a rendered document is "variant".
 * @param cause Thrown value.
 * @param fallback Text for non-error values.
 */
function describe(cause: unknown, fallback: string): string {
  return cause instanceof HistoireSdkError ? cause.message.replace(/preview/gi, 'variant') : cause instanceof Error ? cause.message : fallback
}

/**
 * Panel model over one frame's inspection handle. It reads nothing on its own: every operation is
 * explicit, results are dropped when the frame or document changes, and the overlay lease the
 * panel owns is released with it.
 * @param context Reactive reference to the frame context the tab currently renders.
 */
export function useInspection(context: Readonly<Ref<FrameScopedContext>>) {
  const revision = ref(0)
  const result = shallowRef<HistoireReadonly<HistoireVariantInspection>>()
  const domResult = shallowRef<HistoireReadonly<HistoireDomInspection>>()
  const components = shallowRef<HistoireReadonly<HistoireComponentTreeInspection>>()
  const component = shallowRef<HistoireReadonly<HistoireComponentInspection>>()
  const audit = shallowRef<HistoireReadonly<HistoireAccessibilityInspection>>()
  const lease = shallowRef<HistoireReadonly<HistoireHighlightLease>>()
  const error = ref<string>()
  const running = ref(false)
  const operationLabel = ref<Operation>('state')
  let operation: AbortController | undefined
  let leaseTimer: ReturnType<typeof setTimeout> | undefined
  let generation = 0

  // Grants and the document identity change with runtime and context publications.
  watch(context, (current, _previous, onCleanup) => {
    const bump = () => revision.value++
    // Context notifications cover source and selection changes; catalog ones carry grant changes.
    const stops = [current.runtime.subscribe(bump), current.subscribe(bump), current.catalog.subscribe?.(bump)]
    current.inspection?.signal.addEventListener('abort', bump, { once: true })
    onCleanup(() => {
      for (const stop of stops) stop?.()
      current.inspection?.signal.removeEventListener('abort', bump)
    })
  }, { immediate: true, flush: 'sync' })

  /** Live handle while the frame still has a ready document. */
  function handle(): FrameInspection | undefined {
    void revision.value
    const inspection = context.value.inspection
    return inspection && !inspection.signal.aborted && inspection.owner ? inspection : undefined
  }
  /**
   * Whether the frame grants `capability` right now.
   * @param capability Inspection capability name.
   */
  function granted(capability: keyof HistoireInspectionCapabilities): boolean {
    return handle()?.granted(capability) === true
  }
  const variantAvailable = computed(() => granted('variant'))
  const domAvailable = computed(() => granted('dom'))
  const componentsAvailable = computed(() => granted('components'))
  const componentDetailsAvailable = computed(() => granted('componentDetails'))
  const auditAvailable = computed(() => granted('accessibilityAudit'))
  const pickAvailable = computed(() => granted('pick'))
  const highlightAvailable = computed(() => granted('highlightLease'))
  const available = computed(() => variantAvailable.value || domAvailable.value || componentsAvailable.value || auditAvailable.value || pickAvailable.value || highlightAvailable.value)
  /** Distinguishes A/B/A visits even when their target and source strings repeat. */
  const identity = computed(() => {
    const owner = handle()?.owner
    return owner ? JSON.stringify([owner, context.value.frame.key]) : ''
  })

  /**
   * Release only the exact overlay lease this panel owns.
   * @param reportFailure Whether a failure to clear is shown to the user.
   */
  async function clearLease(reportFailure = false): Promise<void> {
    const old = lease.value
    const request = generation
    const inspection = context.value.inspection
    lease.value = undefined
    clearTimeout(leaseTimer)
    leaseTimer = undefined
    if (!old || !inspection) return
    try {
      await inspection.clearHighlight(old)
    }
    catch (cause) {
      if (reportFailure && request === generation) error.value = describe(cause, 'Could not clear highlight')
    }
  }
  /** Clears data and cancels only this panel's work. */
  function retire(): void {
    generation++
    operation?.abort()
    void clearLease()
    operation = undefined
    running.value = false
    error.value = undefined
    result.value = undefined
    domResult.value = undefined
    components.value = undefined
    component.value = undefined
    audit.value = undefined
  }
  watch([identity, variantAvailable, domAvailable, componentsAvailable, componentDetailsAvailable, auditAvailable, pickAvailable, highlightAvailable], retire, { flush: 'sync' })

  /** Retire a prior DOM read when a later point pick finds no element. */
  function clearDom(): void {
    generation++
    operation?.abort()
    operation = undefined
    running.value = false
    error.value = undefined
    domResult.value = undefined
  }

  /**
   * Starts one explicit operation and applies its result only while it is still current.
   * @param label Status label while running.
   * @param run Performs the call on the captured handle.
   * @param apply Stores the result.
   * @param failure Text for non-error failures.
   */
  async function execute<T extends { owner: Parameters<typeof sameInspectionOwner>[0] }>(label: Operation, run: (inspection: FrameInspection, signal: AbortSignal) => Promise<T>, apply: (value: T) => void, failure: string): Promise<void> {
    const inspection = handle()
    const owner = inspection?.owner
    if (!inspection || !owner) return
    operation?.abort()
    const controller = new AbortController()
    operation = controller
    const request = ++generation
    running.value = true
    operationLabel.value = label
    error.value = undefined
    try {
      const next = await run(inspection, controller.signal)
      const live = handle()?.owner
      if (request === generation && !controller.signal.aborted && live && sameInspectionOwner(live, owner) && sameInspectionOwner(next.owner, owner)) apply(next)
    }
    catch (cause) {
      if (request === generation && !controller.signal.aborted) error.value = describe(cause, failure)
    }
    finally {
      if (request === generation) {
        operation = undefined
        running.value = false
      }
    }
  }
  /**
   * Read the variant state.
   */
  function readState(): Promise<void> {
    return variantAvailable.value ? execute('state', (inspection, signal) => inspection.variant({ signal }), value => result.value = value, 'Inspection failed') : Promise.resolve()
  }
  /**
   * Read a DOM subtree.
   * @param selector Root selector; the variant root when omitted.
   */
  function readDom(selector?: string): Promise<void> {
    return domAvailable.value ? execute('DOM', (inspection, signal) => inspection.dom({ ...(selector ? { selector } : {}), signal }), value => domResult.value = value, 'Inspection failed') : Promise.resolve()
  }
  /** Read the component tree. */
  function readComponents(): Promise<void> {
    return componentsAvailable.value
      ? execute('components', (inspection, signal) => inspection.components({ signal }), (value) => {
          components.value = value
          component.value = undefined
        }, 'Inspection failed')
      : Promise.resolve()
  }
  /**
   * Read one component's details.
   * @param id Component identity from the tree.
   */
  function readComponent(id: string): Promise<void> {
    if (!componentDetailsAvailable.value || !id) return Promise.resolve()
    component.value = undefined
    return execute('component', (inspection, signal) => inspection.component({ componentId: id, signal }), value => component.value = value, 'Inspection failed')
  }
  /** Run the accessibility audit. */
  function runAudit(): Promise<void> {
    return auditAvailable.value ? execute('accessibility audit', (inspection, signal) => inspection.accessibility({ signal }), value => audit.value = value, 'Inspection failed') : Promise.resolve()
  }
  /**
   * Create one bounded lease, clearing any predecessor without touching other owners.
   * @param selector Element to highlight.
   */
  async function highlight(selector: string): Promise<void> {
    if (!highlightAvailable.value || !selector) return
    await clearLease()
    await execute('highlight', (inspection, signal) => inspection.highlightLease({ selector, durationMs: 5000, signal }), (next) => {
      lease.value = next
      leaseTimer = setTimeout(() => {
        if (lease.value === next) lease.value = undefined
      }, 5000)
    }, 'Highlight failed')
  }
  onScopeDispose(retire)
  return { available, variantAvailable, domAvailable, componentsAvailable, componentDetailsAvailable, auditAvailable, pickAvailable, highlightAvailable, result, domResult, components, component, audit, lease, error, running, operationLabel, identity, clearDom, readState, readDom, readComponents, readComponent, runAudit, highlight, clearHighlight: () => clearLease(true) }
}
