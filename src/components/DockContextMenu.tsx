import { AnimatePresence, motion } from 'framer-motion'
import { AppWindow, Minus, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { transition } from '@/utils/motion'

interface DockContextMenuProps {
  isOpen: boolean
  label: string
  isWindowOpen: boolean
  isWindowFocused: boolean
  onOpenOrFocus: () => void
  onMinimize: () => void
  onCloseWindow: () => void
  onDismiss: () => void
}

export function DockContextMenu({
  isOpen,
  label,
  isWindowOpen,
  isWindowFocused,
  onOpenOrFocus,
  onMinimize,
  onCloseWindow,
  onDismiss,
}: DockContextMenuProps) {
  const { t } = useTranslation()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onDismiss()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismiss()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onDismiss])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          role="menu"
          aria-label={t('desktop.dockOptions', { label })}
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.95 }}
          transition={transition.fast}
          onContextMenu={(event) => event.preventDefault()}
          className="absolute bottom-full left-1/2 z-50 mb-3 w-40 -translate-x-1/2 origin-bottom rounded-icon border border-surface-border bg-void-50/95 bg-glass-panel p-1.5 shadow-window backdrop-blur-glass"
        >
          <p className="truncate px-2 py-1 text-[11px] font-medium text-ink-muted">
            {label}
          </p>

          <div className="my-1 h-px bg-surface-border" />

          {isWindowOpen ? (
            <>
              {isWindowFocused ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onMinimize()
                    onDismiss()
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
                >
                  <Minus
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-ink-muted"
                    strokeWidth={2}
                  />
                  <span>{t('desktop.minimize')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenOrFocus()
                    onDismiss()
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
                >
                  <AppWindow
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-ink-muted"
                    strokeWidth={2}
                  />
                  <span>{t('desktop.show')}</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCloseWindow()
                  onDismiss()
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:bg-state-danger/15 hover:text-state-danger"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t('desktop.closeWindow')}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenOrFocus()
                onDismiss()
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
            >
              <AppWindow
                aria-hidden="true"
                className="h-3.5 w-3.5 text-ink-muted"
                strokeWidth={2}
              />
              <span>{t('desktop.open')}</span>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default DockContextMenu
