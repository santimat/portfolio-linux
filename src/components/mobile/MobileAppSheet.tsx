import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, Home } from 'lucide-react'
import { WindowContent } from '@/components/windows/WindowContent'
import { useWindows } from '@/hooks/useWindows'
import { transition } from '@/utils/motion'

export function MobileAppSheet() {
  const { windows, closeWindow, unfocusAll } = useWindows()

  const visibleWindows = windows
    .filter((win) => !win.isMinimized)
    .sort((a, b) => a.zIndex - b.zIndex)

  const topWindow = visibleWindows[visibleWindows.length - 1] ?? null
  const hasPreviousWindow = visibleWindows.length > 1

  const handleGoHome = () => {
    for (const win of visibleWindows) {
      closeWindow(win.id)
    }
    unfocusAll()
  }

  return (
    <AnimatePresence>
      {topWindow && (
        <motion.section
          key={topWindow.id}
          aria-label={topWindow.title}
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 24 }}
          transition={transition.base}
          className="fixed inset-0 z-30 flex flex-col bg-void/90 bg-glass-panel pt-11 text-ink backdrop-blur-glass"
        >
          {/* Barra de navegación iOS */}
          <div className="grid h-12 shrink-0 grid-cols-3 items-center border-b border-surface-border px-3">
            <button
              type="button"
              onClick={() => closeWindow(topWindow.id)}
              className="col-start-1 inline-flex cursor-pointer items-center gap-0.5 justify-self-start rounded-lg px-1.5 py-1 text-sm font-medium text-ink transition-colors active:bg-surface-hover"
            >
              <ChevronLeft
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={2.2}
              />
              <span>{hasPreviousWindow ? 'Atrás' : 'Inicio'}</span>
            </button>

            <h1 className="col-start-2 truncate justify-self-center text-sm font-semibold tracking-tight text-ink">
              {topWindow.title}
            </h1>

            {hasPreviousWindow && (
              <button
                type="button"
                onClick={handleGoHome}
                aria-label="Volver al inicio"
                className="col-start-3 flex h-8 w-8 cursor-pointer items-center justify-center justify-self-end rounded-lg text-ink-muted transition-colors active:bg-surface-hover"
              >
                <Home aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Contenido scrollable de la app */}
          <div className="flex-1 overflow-y-auto px-4 pt-4 text-[15px] select-text">
            <div className="flex min-h-full flex-col pb-8">
              <WindowContent windowItem={topWindow} />
            </div>
          </div>

          {/* Home indicator iOS */}
          <div className="flex shrink-0 items-center justify-center pb-2.5 pt-2">
            <button
              type="button"
              onClick={handleGoHome}
              aria-label="Volver al Homescreen"
              className="flex cursor-pointer items-center justify-center px-8 py-1"
            >
              <span className="h-1.5 w-32 rounded-full bg-ink/35 transition-colors active:bg-ink/60" />
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

export default MobileAppSheet
