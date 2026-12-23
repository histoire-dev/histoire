import type { createShortcutRegistry, ShortcutScope } from '../util/shortcuts.js'
import { HISTOIRE_SEARCH_FOCUS, HISTOIRE_SHOW_UI, HISTOIRE_TOGGLE_THEME, HISTOIRE_TOGGLE_UI, useHistoireContext, useHistoireResource } from '@histoire/vue/internal'
import { onMounted } from 'vue'
import { useThemeToggle } from '../components/shell/theme-toggle.js'

/** Frame intents, each dispatched on the provider that owns the frame. */
const FRAME_INTENTS = [HISTOIRE_SEARCH_FOCUS, HISTOIRE_TOGGLE_UI, HISTOIRE_SHOW_UI, HISTOIRE_TOGGLE_THEME]
/** Matches providers except those the workbench mounts for its own parts (selected inspector). */
const FOREIGN_PROVIDER = '.histoire-provider:not(.histoire-selected-inspector)'

/** Inputs of {@link useWorkbenchKeyboard}. */
export interface WorkbenchKeyboardOptions {
  /** Registry of this workbench. */
  shortcuts: ReturnType<typeof createShortcutRegistry>
  /** Focus scopes containing a key target inside the provider, innermost first. */
  scopes: (target: Element) => readonly ShortcutScope[]
  /** Dev-only shortcuts run. */
  dev: boolean
  /** Book hides its color scheme switch, which disables the theme shortcut too. */
  hideTheme?: boolean
  /** Receives theme update failures. */
  error: (error: unknown) => void
}

/**
 * Routes keys to the workbench registry and owns the theme shortcut, which has to outlive the
 * rail (hidden UI): an unhandled combination runs the browser's own action.
 * @param options Registry, focus scopes and theme availability.
 */
export function useWorkbenchKeyboard(options: WorkbenchKeyboardOptions): void {
  const { shortcuts, hideTheme } = options
  const context = useHistoireContext()
  const toggleTheme = useThemeToggle(options.error)
  useHistoireResource(shortcuts.bind('global.theme', toggleTheme, { allowInput: true, enabled: () => !hideTheme }))
  let root: HTMLElement | null = null

  /** Whether an element belongs to this workbench rather than a nested embed. */
  function owns(target: Element | null): boolean {
    return Boolean(root) && target?.closest?.(FOREIGN_PROVIDER) === root
  }

  /** Keyboard scope belongs to exact provider; nested embeds retain their bindings. */
  function keydown(event: KeyboardEvent): void {
    const target = event.target as Element
    if (!owns(target)) return
    shortcuts.handle(event, options.scopes(target), options.dev)
  }

  /**
   * With nothing focused (fresh load, removed control) keys target the page itself, above the
   * provider root: only page-wide actions apply. Other focused host elements stay untouched.
   */
  function unfocusedKeydown(event: KeyboardEvent): void {
    const document = root?.ownerDocument
    if (!document || (event.target !== document.body && event.target !== document.documentElement)) return
    shortcuts.handle(event, ['global'], options.dev)
  }

  /** Controls in the inspector report to its provider; their intents are the workbench's. */
  function forwardIntent(event: Event): void {
    const target = event.target as Element
    if (target === root || !owns(target)) return
    root!.dispatchEvent(new (root!.ownerDocument.defaultView!.Event)(event.type, { cancelable: true }))
  }

  /** Theme intent relayed from a story or controls document this provider owns. */
  function requestTheme(event: Event): void {
    if (event.target === root && !hideTheme) toggleTheme()
  }

  onMounted(() => {
    root = context.root.value
    root?.addEventListener('keydown', keydown)
    root?.addEventListener(HISTOIRE_TOGGLE_THEME, requestTheme)
    // Intents do not bubble, so nested ones are only visible while capturing.
    for (const type of FRAME_INTENTS) root?.addEventListener(type, forwardIntent, true)
    root?.ownerDocument.addEventListener('keydown', unfocusedKeydown)
  })
  useHistoireResource(() => {
    root?.removeEventListener('keydown', keydown)
    root?.removeEventListener(HISTOIRE_TOGGLE_THEME, requestTheme)
    for (const type of FRAME_INTENTS) root?.removeEventListener(type, forwardIntent, true)
    root?.ownerDocument.removeEventListener('keydown', unfocusedKeydown)
    root = null
  })
}
