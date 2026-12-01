import { AnimatePresence, motion } from 'framer-motion'
import { Info, Palette, Settings as SettingsIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useWindowActions } from '@/hooks/useWindows'

interface SettingsProps {
  className?: string
}

export function Settings({ className }: SettingsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { openWindow } = useWindowActions()

  const handleOpenAppearance = () => {
    openWindow({
      id: 'appearance',
      title: 'Apariencia',
      icon: Palette,
    })
    setIsOpen(false)
  }

  const handleOpenStack = () => {
    openWindow({
      id: 'stack',
      title: 'Stack',
      icon: Info,
    })
    setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`.trim()}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Configuración"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors ${
          isOpen
            ? 'bg-surface-active text-ink'
            : 'text-ink-muted hover:bg-surface-hover hover:text-ink'
        }`}
      >
        <SettingsIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label="Configuración"
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-48 origin-top-right rounded-window border border-surface-border bg-void-50/85 bg-glass-panel p-1.5 shadow-window backdrop-blur-glass"
          >
            <button
              type="button"
              role="menuitem"
              onClick={handleOpenAppearance}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-surface-hover"
            >
              <Palette
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                strokeWidth={2}
              />
              <span>Apariencia</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleOpenStack}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-surface-hover"
            >
              <Info
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                strokeWidth={2}
              />
              <span>Stack</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Settings
