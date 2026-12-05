import { useEffect } from 'react'
import { useWindowStore } from '@/stores/windowStore'

// Atajos de teclado del escritorio:
//   Alt+`        → siguiente ventana (Alt+Shift+` → anterior), restaura minimizadas
//   Alt+W        → cerrar la ventana activa
//   Alt+M        → minimizar la ventana activa
// Se usa `event.code` para que funcione igual con teclado US o español
// (la tecla a la izquierda del 1 es siempre `Backquote`).

function focusDesktop() {
  document
    .querySelector<HTMLElement>('[data-desktop-icon][tabindex="0"]')
    ?.focus({ preventScroll: true })
}

// ¿El foco quedó en el body o dentro de una ventana que ya no está visible?
function isFocusLost() {
  const active = document.activeElement
  if (!active || active === document.body) return true

  const frame = active.closest<HTMLElement>('[data-window-frame]')
  if (!frame) return false

  const id = frame.dataset.windowId
  const win = useWindowStore.getState().windows.find((item) => item.id === id)
  return !win || win.isMinimized
}

export function useWindowShortcuts() {
  useEffect(() => {
    let lastInputWasKeyboard = false

    const handlePointerDown = () => {
      lastInputWasKeyboard = false
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      lastInputWasKeyboard = true
      if (!event.altKey || event.ctrlKey || event.metaKey) return

      const { windows, focusedWindowId, focusWindow, closeWindow, minimizeWindow } =
        useWindowStore.getState()

      if (event.code === 'Backquote') {
        if (windows.length === 0) return
        event.preventDefault()

        const currentIndex = windows.findIndex((win) => win.id === focusedWindowId)
        const step = event.shiftKey ? -1 : 1
        const nextIndex =
          currentIndex === -1
            ? 0
            : (currentIndex + step + windows.length) % windows.length
        focusWindow(windows[nextIndex].id)
        return
      }

      if (!focusedWindowId || event.shiftKey) return

      if (event.code === 'KeyW') {
        event.preventDefault()
        closeWindow(focusedWindowId)
      } else if (event.code === 'KeyM') {
        event.preventDefault()
        minimizeWindow(focusedWindowId)
      }
    }

    // Si se cierra o minimiza la última ventana activa usando el teclado,
    // el foco vuelve al escritorio en lugar de perderse en el body
    let restoreTimer: number | undefined
    const unsubscribe = useWindowStore.subscribe((state, prev) => {
      if (state.focusedWindowId !== null || prev.focusedWindowId === null) return

      const previous = state.windows.find((win) => win.id === prev.focusedWindowId)
      const wasDismissed = !previous || previous.isMinimized
      if (!wasDismissed || !lastInputWasKeyboard) return

      window.clearTimeout(restoreTimer)
      restoreTimer = window.setTimeout(() => {
        if (isFocusLost()) focusDesktop()
      }, 0)
    })

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown, true)

    return () => {
      unsubscribe()
      window.clearTimeout(restoreTimer)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [])
}
