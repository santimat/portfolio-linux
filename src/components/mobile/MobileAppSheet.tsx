import {
  AnimatePresence,
  motion,
  type PanInfo,
  useDragControls,
  type Variants,
} from 'framer-motion'
import { ChevronLeft, Home } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { WindowContent } from '@/components/windows/WindowContent'
import { useWindows, type WindowItem } from '@/hooks/useWindows'
import { WINDOW_TITLE_KEYS } from '@/i18n'
import { transition } from '@/utils/motion'

type NavDirection = 'open' | 'close' | 'push' | 'pop'

const SWIPE_BACK_OFFSET = 90
const SWIPE_BACK_VELOCITY = 420

function computeNavDirection(
  prevCount: number,
  currCount: number,
  prevTopId: string | null,
  currTopId: string | null,
): NavDirection {
  if (prevCount === 0 && currCount > 0) return 'open'
  if (prevCount > 0 && currCount === 0) return 'close'
  if (currCount > prevCount) return 'push'
  if (currCount < prevCount) return 'pop'
  if (prevTopId !== currTopId) return 'push'
  return 'open'
}

const sheetVariants: Variants = {
  initial: (direction: NavDirection) => {
    if (direction === 'push') {
      return { x: '100%', y: 0, scale: 1, opacity: 0.92 }
    }
    if (direction === 'pop') {
      return { x: '-24%', y: 0, scale: 1, opacity: 0.72 }
    }
    return { x: 0, y: 36, scale: 0.96, opacity: 0 }
  },
  animate: {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
  },
  exit: (direction: NavDirection) => {
    if (direction === 'push') {
      return { x: '-24%', y: 0, scale: 1, opacity: 0.72 }
    }
    if (direction === 'pop') {
      return { x: '100%', y: 0, scale: 1, opacity: 0.92 }
    }
    return { x: 0, y: 36, scale: 0.96, opacity: 0 }
  },
}

interface MobileAppSheetViewProps {
  windowItem: WindowItem
  depth: number
  hasPreviousWindow: boolean
  navDirection: NavDirection
  onBack: () => void
  onGoHome: () => void
}

function MobileAppSheetView({
  windowItem,
  depth,
  hasPreviousWindow,
  navDirection,
  onBack,
  onGoHome,
}: MobileAppSheetViewProps) {
  const { t } = useTranslation()
  const dragControls = useDragControls()
  const titleKey = WINDOW_TITLE_KEYS[windowItem.id]
  const windowTitle = titleKey ? t(titleKey) : windowItem.title

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (
      info.offset.x > SWIPE_BACK_OFFSET ||
      info.velocity.x > SWIPE_BACK_VELOCITY
    ) {
      onBack()
    }
  }

  return (
    <motion.section
      aria-label={windowTitle}
      custom={navDirection}
      variants={sheetVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={transition.base}
      drag="x"
      dragListener={false}
      dragControls={dragControls}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0, right: 0.7 }}
      dragTransition={{ bounceStiffness: 420, bounceDamping: 36 }}
      onDragEnd={handleDragEnd}
      style={{ zIndex: 30 + Math.min(depth, 8) }}
      className="fixed inset-0 flex flex-col bg-void/95 pt-[calc(2.75rem+env(safe-area-inset-top,0px))] text-ink shadow-window backdrop-blur-md"
    >
      {/* Zona táctil del borde izquierdo para deslizar hacia atrás sin interferir con el scroll vertical */}
      <div
        aria-hidden="true"
        onPointerDown={(event) => dragControls.start(event)}
        className="absolute bottom-0 left-0 top-[calc(2.75rem+3.25rem+env(safe-area-inset-top,0px))] z-20 w-5 touch-pan-y"
      />

      {/* Barra de navegación */}
      <div className="grid min-h-13 shrink-0 grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center gap-1 border-b border-surface-border pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))]">
        <button
          type="button"
          onClick={onBack}
          className="col-start-1 -ml-1.5 inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-0.5 justify-self-start rounded-xl px-2 text-[15px] font-medium text-ink transition-colors active:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ChevronLeft
            aria-hidden="true"
            className="h-5 w-5 shrink-0"
            strokeWidth={2.2}
          />
          <span>{hasPreviousWindow ? t('common.back') : t('common.home')}</span>
        </button>

        <h1 className="col-start-2 max-w-[52vw] truncate justify-self-center text-[17px] font-semibold tracking-tight text-ink">
          {windowTitle}
        </h1>

        {hasPreviousWindow && (
          <button
            type="button"
            onClick={onGoHome}
            aria-label={t('common.backToHome')}
            className="col-start-3 -mr-1.5 flex h-11 w-11 cursor-pointer items-center justify-center justify-self-end rounded-xl text-ink-muted transition-colors active:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Home aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Contenido scrollable de la app */}
      <div className="flex-1 overflow-y-auto pt-3 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] scroll-pb-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))] text-[15px] select-text">
        <div className="flex min-h-full flex-col pb-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))]">
          <WindowContent windowItem={windowItem} variant="mobile" />
        </div>
      </div>
    </motion.section>
  )
}

export function MobileAppSheet() {
  const { windows, closeWindow, unfocusAll } = useWindows()

  const visibleWindows = windows
    .filter((win) => !win.isMinimized)
    .sort((a, b) => a.zIndex - b.zIndex)

  const topWindow = visibleWindows[visibleWindows.length - 1] ?? null
  const hasPreviousWindow = visibleWindows.length > 1

  const [navState, setNavState] = useState<{
    count: number
    topId: string | null
    direction: NavDirection
  }>({
    count: visibleWindows.length,
    topId: topWindow?.id ?? null,
    direction: 'open',
  })

  let navDirection = navState.direction
  const currentTopId = topWindow?.id ?? null
  if (
    visibleWindows.length !== navState.count ||
    currentTopId !== navState.topId
  ) {
    navDirection = computeNavDirection(
      navState.count,
      visibleWindows.length,
      navState.topId,
      currentTopId,
    )
    setNavState({
      count: visibleWindows.length,
      topId: currentTopId,
      direction: navDirection,
    })
  }

  useEffect(() => {
    if (!topWindow) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      closeWindow(topWindow.id)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [topWindow, closeWindow])

  const handleGoHome = () => {
    for (const win of visibleWindows) {
      closeWindow(win.id)
    }
    unfocusAll()
  }

  return (
    <AnimatePresence custom={navDirection}>
      {topWindow && (
        <MobileAppSheetView
          key={topWindow.id}
          windowItem={topWindow}
          depth={visibleWindows.length}
          hasPreviousWindow={hasPreviousWindow}
          navDirection={navDirection}
          onBack={() => closeWindow(topWindow.id)}
          onGoHome={handleGoHome}
        />
      )}
    </AnimatePresence>
  )
}

export default MobileAppSheet
