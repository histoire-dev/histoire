import { useHistoireControls } from '@histoire/controls/vue'
import { useHistoireContext } from '@histoire/vue/internal'

/**
 * Light/dark switch of the current provider. Explicit provider settings retain the standalone
 * color-scheme storage adapter.
 * @param error Receives settings failures.
 */
export function useThemeToggle(error: (error: unknown) => void): () => void {
  const context = useHistoireContext()
  const dark = useHistoireControls()!.dark
  return () => {
    void context.session.settings.update({ colorScheme: dark.value ? 'light' : 'dark' }).catch(error)
  }
}
