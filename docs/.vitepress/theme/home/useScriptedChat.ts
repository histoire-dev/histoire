import { onBeforeUnmount, onMounted, ref } from 'vue'

/** Phases of the scripted exchange: waiting to start, the user typing, the agent thinking, its reply streaming, finished. */
export type ChatPhase = 'idle' | 'typing' | 'thinking' | 'streaming' | 'done'

/** Options of {@link useScriptedChat}. */
export interface ScriptedChatOptions {
  /** Message the visitor appears to type. */
  prompt: string
  /** Answer streamed back by the agent, token by token. */
  reply: string
  /** Delay before the user starts typing, in milliseconds. */
  startDelay?: number
}

/** Pause for a random duration between `min` and `max` milliseconds. */
function pause(min: number, max: number, timers: ReturnType<typeof setTimeout>[]) {
  return new Promise<void>(resolve => timers.push(setTimeout(resolve, min + Math.random() * (max - min))))
}

/**
 * Plays a believable exchange: the prompt is typed with uneven key timing, the agent "thinks"
 * for a moment, then its reply streams in word by word. With reduced motion the final text is shown at once.
 * Timers are cleared on unmount and the script starts on mount, so nothing runs during SSR.
 * @param options Prompt, reply and start delay
 */
export function useScriptedChat(options: ScriptedChatOptions) {
  const typed = ref('')
  const streamed = ref('')
  const phase = ref<ChatPhase>('idle')
  const timers: ReturnType<typeof setTimeout>[] = []
  let cancelled = false

  /** Runs the whole script once. Each step re-checks cancellation so unmounting stops it. */
  async function play() {
    await pause(options.startDelay ?? 800, options.startDelay ?? 800, timers)
    phase.value = 'typing'
    for (const char of options.prompt) {
      if (cancelled) return
      typed.value += char
      // Slightly longer after spaces and punctuation, like real typing.
      await pause(/[\s,.]/.test(char) ? 90 : 35, /[\s,.]/.test(char) ? 190 : 110, timers)
    }
    await pause(350, 500, timers)
    if (cancelled) return
    phase.value = 'thinking'
    await pause(900, 1300, timers)
    if (cancelled) return
    phase.value = 'streaming'
    // Tokens are words with their trailing space, arriving at an uneven pace like a streamed response.
    for (const token of options.reply.match(/\S+\s*/g) ?? []) {
      if (cancelled) return
      streamed.value += token
      await pause(45, 150, timers)
    }
    phase.value = 'done'
  }

  onMounted(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typed.value = options.prompt
      streamed.value = options.reply
      phase.value = 'done'
      return
    }
    void play()
  })
  onBeforeUnmount(() => {
    cancelled = true
    timers.forEach(clearTimeout)
  })

  return { typed, streamed, phase }
}
