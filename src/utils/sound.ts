import { bind, type PlayOptions, play, type SoundName } from 'cuelume'
import type { FormEvent as ReactFormEvent } from 'react'

const CLICK_DEDUPE_MS = 80
const TYPE_THROTTLE_MS = 40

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

/**
 * Sonido suave de tipeo pensado exclusivamente para el formulario de feedback.
 * Usa `InputEvent` para funcionar igual en teclados físicos (desktop) y virtuales
 * (iOS / Android Gboard), con throttle y volumen bajo para no resultar molesto.
 */
export function playFeedbackTypeSound(
  event: ReactFormEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  const field = event.currentTarget
  if (field.type === 'password') return

  const native = event.nativeEvent as Partial<InputEvent>
  const inputType = native.inputType ?? ''

  let keyRole: 'printable' | 'space' | 'delete' | 'enter' | null = null

  if (inputType.startsWith('delete')) {
    keyRole = 'delete'
  } else if (
    inputType === 'insertLineBreak' ||
    inputType === 'insertParagraph'
  ) {
    keyRole = 'enter'
  } else if (
    inputType === 'insertText' ||
    inputType === 'insertCompositionText'
  ) {
    const data = native.data
    if (!data) return
    keyRole = data.endsWith(' ') ? 'space' : 'printable'
  }

  if (!keyRole) return

  const now = performance.now()
  if (now - lastTypeAt < TYPE_THROTTLE_MS) return
  lastTypeAt = now

  play('type', {
    key: keyRole,
    emphasis: 'subtle',
    volume: 0.25,
  })
}

function resolveClickInput(
  event: MouseEvent,
): PlayOptions['input'] | undefined {
  if (event.detail === 0) return 'keyboard'
  const pointerType = (event as Partial<PointerEvent>).pointerType
  if (
    pointerType === 'mouse' ||
    pointerType === 'touch' ||
    pointerType === 'pen'
  ) {
    return pointerType
  }
  return undefined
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
      input: resolveClickInput(event),
    })
  }

  document.addEventListener('click', handleClick)

  return () => {
    document.removeEventListener('click', handleClick)
    unbind()
  }
}
