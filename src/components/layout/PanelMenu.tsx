import { AnimatePresence, motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { transition } from '@/utils/motion'

export interface PanelMenuItem {
  id: string
  label: string
  icon: LucideIcon | string
  invertIcon?: boolean
  hint?: string
  separatorBefore?: boolean
  onSelect: () => void
}

interface PanelMenuProps {
  label: string
  items: PanelMenuItem[]
  align?: 'left' | 'right'
  className?: string
  triggerClassName?: string
  children: ReactNode
}

// Menú desplegable de la barra superior (marca y ajustes)
export function PanelMenu({
  label,
  items,
  align = 'right',
  className,
  triggerClassName,
  children,
}: PanelMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    // Foco en el primer ítem para poder seguir con el teclado
    menuRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
      ?.focus()

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        containerRef.current
          ?.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')
          ?.focus()
        return
      }

      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      const menuItems = Array.from(
        menuRef.current?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]',
        ) ?? [],
      )
      if (menuItems.length === 0) return
      event.preventDefault()
      const currentIndex = menuItems.indexOf(
        document.activeElement as HTMLButtonElement,
      )
      const step = event.key === 'ArrowDown' ? 1 : -1
      const nextIndex =
        (currentIndex + step + menuItems.length) % menuItems.length
      menuItems[nextIndex]?.focus()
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
        aria-label={label}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`flex h-6 cursor-pointer items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-ink/50 ${
          isOpen
            ? 'bg-surface-active text-ink'
            : 'text-ink-muted hover:bg-surface-hover hover:text-ink'
        } ${triggerClassName ?? ''}`}
      >
        {children}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label={label}
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={transition.fast}
            className={`absolute top-full z-10 mt-2 w-56 rounded-window border border-surface-border bg-void-50/97 bg-glass-panel p-1.5 shadow-window backdrop-blur-glass ${
              align === 'right'
                ? 'right-0 origin-top-right'
                : 'left-0 origin-top-left'
            }`}
          >
            {items.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.id}>
                  {item.separatorBefore && (
                    <div
                      role="separator"
                      className="mx-2 my-1.5 h-px bg-surface-border"
                    />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsOpen(false)
                      item.onSelect()
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none"
                  >
                    {typeof Icon === 'string' ? (
                      <img
                        src={Icon}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className={`h-3.5 w-3.5 shrink-0 object-contain ${
                          item.invertIcon ? 'icon-adaptive' : ''
                        }`}
                      />
                    ) : (
                      <Icon
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                        strokeWidth={2}
                      />
                    )}
                    <span className="flex-1">{item.label}</span>
                    {item.hint && (
                      <span className="text-xs font-normal text-ink-faint">
                        {item.hint}
                      </span>
                    )}
                  </button>
                </div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PanelMenu
