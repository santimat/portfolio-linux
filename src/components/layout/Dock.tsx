import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AboutDockItem } from '@/components/AboutDockItem'
import { transition } from '@/utils/motion'
import {
  DockPointerProvider,
  useDockPointer,
} from '@/components/layout/dockPointer'
import { RunningAppsDock } from '@/components/RunningAppsDock'
import { SocialLinks } from '@/components/SocialLinks'
import { useWindowStore } from '@/stores/windowStore'

const TRIGGER_ZONE_HEIGHT = 18
const HIDE_DELAY_MS = 280
const DOCK_BOTTOM_OFFSET = 12

// Rect del dock en su posición visible, sin contar la animación de ocultado
function getDockRestingRect(nav: HTMLElement) {
  const width = nav.offsetWidth
  const height = nav.offsetHeight
  const left = (window.innerWidth - width) / 2
  const bottom = window.innerHeight - DOCK_BOTTOM_OFFSET
  return { left, right: left + width, top: bottom - height, bottom }
}

// ¿Alguna ventana visible se superpone con el dock?
function isDockCoveredByWindow(nav: HTMLElement) {
  const dock = getDockRestingRect(nav)
  const frames = document.querySelectorAll<HTMLElement>(
    '[data-window-frame]:not([aria-hidden="true"])',
  )

  return Array.from(frames).some((frame) => {
    const rect = frame.getBoundingClientRect()
    return (
      rect.width > 0 &&
      rect.left < dock.right &&
      rect.right > dock.left &&
      rect.top < dock.bottom &&
      rect.bottom > dock.top
    )
  })
}

export function Dock() {
  const { t } = useTranslation()
  const navRef = useRef<HTMLElement>(null)
  const pointerX = useDockPointer()
  const windowsSignature = useWindowStore((state) =>
    state.windows
      .map((win) => `${win.id}:${win.isMinimized}:${win.isMaximized}:${win.snapZone}`)
      .join('|'),
  )

  const [hasInteracted, setHasInteracted] = useState(false)
  const [isCovered, setIsCovered] = useState(false)
  const [isRevealed, setIsRevealed] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const isHoveredRef = useRef(false)
  // Con teclado el dock también se revela: si el foco está adentro no se oculta
  const hasFocusWithinRef = useRef(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const scheduleHide = useCallback(() => {
    clearHideTimer()
    hideTimerRef.current = setTimeout(() => {
      if (!isHoveredRef.current && !hasFocusWithinRef.current) {
        setIsRevealed(false)
      }
    }, HIDE_DELAY_MS)
  }, [clearHideTimer])

  const revealDock = useCallback(() => {
    clearHideTimer()
    setIsRevealed(true)
  }, [clearHideTimer])

  // Recalcula si el dock está tapado: al cambiar ventanas, al soltar un
  // arrastre o redimensionado y al cambiar el tamaño del navegador
  useEffect(() => {
    const updateCovered = () => {
      // Espera al siguiente frame para medir con las posiciones ya aplicadas
      requestAnimationFrame(() => {
        if (navRef.current) {
          setIsCovered(isDockCoveredByWindow(navRef.current))
        }
      })
    }

    updateCovered()
    // Las animaciones de abrir, maximizar o snap terminan después
    const settleTimer = window.setTimeout(updateCovered, 360)

    window.addEventListener('pointerup', updateCovered)
    window.addEventListener('resize', updateCovered)

    return () => {
      window.clearTimeout(settleTimer)
      window.removeEventListener('pointerup', updateCovered)
      window.removeEventListener('resize', updateCovered)
    }
  }, [windowsSignature])

  useEffect(() => {
    if (hasInteracted) return

    const handleFirstInteraction = () => {
      setHasInteracted(true)
      if (!isHoveredRef.current) {
        scheduleHide()
      }
    }

    window.addEventListener('pointerdown', handleFirstInteraction, {
      once: true,
      passive: true,
    })
    window.addEventListener('keydown', handleFirstInteraction, {
      once: true,
      passive: true,
    })
    window.addEventListener('wheel', handleFirstInteraction, {
      once: true,
      passive: true,
    })

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('wheel', handleFirstInteraction)
    }
  }, [hasInteracted, scheduleHide])

  // Solo se oculta cuando una ventana lo taparía; si hay lugar, queda fijo
  const shouldAutoHide = isCovered && hasInteracted && openMenuId === null

  useEffect(() => {
    if (!shouldAutoHide) {
      clearHideTimer()
      return
    }

    const handleMouseMove = (event: MouseEvent) => {
      const nearBottom =
        window.innerHeight - event.clientY <= TRIGGER_ZONE_HEIGHT

      if (nearBottom) {
        revealDock()
      } else if (!isHoveredRef.current && !hasFocusWithinRef.current) {
        scheduleHide()
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      clearHideTimer()
    }
  }, [shouldAutoHide, revealDock, scheduleHide, clearHideTimer])

  const isVisible = !shouldAutoHide || isRevealed

  return (
    <>
      {shouldAutoHide && !isVisible && (
        <div
          aria-hidden="true"
          onMouseEnter={revealDock}
          className="fixed inset-x-0 bottom-0 z-[998] flex h-4 items-end justify-center pb-1"
        >
          {/* Pista de que el dock sigue ahí, oculto */}
          <motion.span
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={transition.base}
            className="h-[3px] w-24 rounded-full bg-ink/35 shadow-glass-inset"
          />
        </div>
      )}

      <motion.nav
        ref={navRef}
        aria-label={t('desktop.dockAriaLabel')}
        initial={false}
        animate={
          isVisible
            ? { y: 0, opacity: 1 }
            : { y: '125%', opacity: 0 }
        }
        transition={transition.base}
        onMouseEnter={() => {
          isHoveredRef.current = true
          revealDock()
        }}
        onFocus={() => {
          hasFocusWithinRef.current = true
          revealDock()
        }}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
            return
          }
          hasFocusWithinRef.current = false
          if (shouldAutoHide && !isHoveredRef.current) {
            scheduleHide()
          }
        }}
        onMouseMove={(event) => pointerX.set(event.clientX)}
        onMouseLeave={() => {
          isHoveredRef.current = false
          pointerX.set(Number.POSITIVE_INFINITY)
          if (shouldAutoHide) {
            scheduleHide()
          }
        }}
        style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
        className="fixed bottom-3 left-1/2 z-[999] -translate-x-1/2 select-none"
      >
        <DockPointerProvider value={pointerX}>
          <div className="flex items-end gap-2 rounded-dock border border-surface-border bg-surface bg-glass-panel px-2.5 pb-1.5 pt-2 shadow-dock backdrop-blur-glass">
            <AboutDockItem openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />

            <span
              aria-hidden="true"
              className="mx-0.5 mb-3 h-7 w-px self-end bg-surface-border"
            />

            <SocialLinks openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />

            <RunningAppsDock openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />
          </div>
        </DockPointerProvider>
      </motion.nav>
    </>
  )
}

export default Dock
