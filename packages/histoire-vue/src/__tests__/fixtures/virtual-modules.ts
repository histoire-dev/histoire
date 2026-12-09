/**
 * Factory for `vi.mock('@histoire/vue/internal', histoireInternalModule)`: standalone specs
 * resolve the package's own internal entry from source. Opt-in per spec, because mixing it with
 * the built entry would split provider injection symbols across two module instances.
 */
export const histoireInternalModule = () => import('../../internal.js')
