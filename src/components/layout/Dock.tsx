import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AboutDockItem } from '@/components/AboutDockItem'
import { RunningAppsDock } from '@/components/RunningAppsDock'
import { SocialLinks } from '@/components/SocialLinks'
import { useHasVisibleWindows } from '@/hooks/useWindows'

const TRIGGER_ZONE_HEIGHT = 18
const HIDE_DELAY_MS = 280

export function Dock() {
  const hasVisibleWindow = useHasVisibleWindows()

  const [hasInteracted, setHasInteracted] = useState(false)
  const [isRevealed, setIsRevealed] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const isHoveredRef = useRef(false)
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
      if (!isHoveredRef.current) {
        setIsRevealed(false)
      }
    }, HIDE_DELAY_MS)
  }, [clearHideTimer])

  const revealDock = useCallback(() => {
    clearHideTimer()
    setIsRevealed(true)
  }, [clearHideTimer])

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

  const shouldAutoHide = hasVisibleWindow && hasInteracted && openMenuId === null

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
      } else if (!isHoveredRef.current) {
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
          className="fixed inset-x-0 bottom-0 z-[998] h-4"
        />
      )}

      <motion.nav
        aria-label="Dock"
        aria-hidden={!isVisible}
        initial={false}
        animate={
          isVisible
            ? { y: 0, opacity: 1 }
            : { y: '125%', opacity: 0 }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => {
          isHoveredRef.current = true
          revealDock()
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false
          if (shouldAutoHide) {
            scheduleHide()
          }
        }}
        style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
        className="fixed bottom-3 left-1/2 z-[999] -translate-x-1/2 select-none"
      >
        <div className="flex items-center gap-2 rounded-dock border border-surface-border bg-surface bg-glass-panel px-2.5 py-2 shadow-dock backdrop-blur-glass">
          <AboutDockItem openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />

          <span
            aria-hidden="true"
            className="mx-0.5 h-7 w-px bg-surface-border"
          />

          <SocialLinks openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />

          <RunningAppsDock openMenuId={openMenuId} onOpenMenu={setOpenMenuId} />
        </div>
      </motion.nav>
    </>
  )
}

export default Dock
