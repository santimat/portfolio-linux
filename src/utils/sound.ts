import { bind, type PlayOptions, play, type SoundName } from 'cuelume'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

const CLICK_DEDUPE_MS = 80
const TYPE_THROTTLE_MS = 40
const IME_KEY_CODE = 229

const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], [role="menuitem"], [role="radio"], [role="tab"]'
const CUELUME_CLICK_ATTRS =
  '[data-cuelume-tap], [data-cuelume-select], [data-cuelume-toggle], [data-cuelume-open], [data-cuelume-close], [data-cuelume-navigate], [data-cuelume-silent]'

let lastSpecificCueAt = -Infinity
let lastTypeAt = -Infinity

/**
 * Reproduce un cue de Cuelume. Si es un sonido específico (distinto de `tap`),
 * evita que el listener global de clicks dispare un `tap` duplicado en el mismo clic.
 */
export function playSound(name: SoundName, options?: PlayOptions) {
  if (name !== 'tap') {
    lastSpecificCueAt = performance.now()
  }
  play(name, options)
}

function canDeleteInField(
  event: ReactKeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  field: HTMLInputElement | HTMLTextAreaElement,
): boolean {
  const { selectionStart: start, selectionEnd: end, value } = field
  if (typeof start !== 'number' || typeof end !== 'number') return true
  if (start !== end) return true
  return event.key === 'Backspace' ? start > 0 : end < value.length
}

/**
 * Sonido suave de tipeo pensado exclusivamente para el formulario de feedback.
 * Filtra atajos, flechas, composición IME y volumen bajo para no resultar molesto.
 */
export function playFeedbackTypeSound(
  event: ReactKeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  const native = event.nativeEvent
  if (native.isComposing || native.keyCode === IME_KEY_CODE) return

  const field = event.currentTarget
  if (field.type === 'password') return

  const { key } = event
  if (key === 'Backspace' || key === 'Delete') {
    if (!canDeleteInField(event, field)) return
  } else {
    if (event.repeat) return
    if (event.metaKey || (event.ctrlKey && !event.altKey)) return
    if (key === 'Enter' && field.tagName === 'INPUT') return
    if (key !== 'Enter' && key.length !== 1) return
  }

  const now = performance.now()
  if (now - lastTypeAt < TYPE_THROTTLE_MS) return
  lastTypeAt = now

  const keyRole =
    key === ' '
      ? 'space'
      : key === 'Enter'
        ? 'enter'
        : key === 'Backspace' || key === 'Delete'
          ? 'delete'
          : 'printable'

  play('type', {
    key: keyRole,
    emphasis: 'subtle',
    volume: 0.25,
  })
}

/**
 * Conecta `bind()` de Cuelume y un listener global de clicks para controles
 * interactivos que no tengan ya un sonido específico asignado.
 */
export function setupGlobalSounds(): () => void {
  if (typeof document === 'undefined') return () => {}

  const unbind = bind()

  const handleClick = (event: MouseEvent) => {
    if (performance.now() - lastSpecificCueAt < CLICK_DEDUPE_MS) return
    if (!(event.target instanceof Element)) return

    const target = event.target.closest(INTERACTIVE_SELECTOR)
    if (!target) return
    if (
      target.matches(':disabled') ||
      target.getAttribute('aria-disabled') === 'true'
    ) {
      return
    }
    if (target.closest(CUELUME_CLICK_ATTRS)) return

    play('tap', {
      input: event.detail === 0 ? 'keyboard' : 'mouse',
    })
  }

  document.addEventListener('click', handleClick)

  return () => {
    document.removeEventListener('click', handleClick)
    unbind()
  }
}
