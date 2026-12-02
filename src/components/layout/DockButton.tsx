import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { type ReactNode, useContext, useRef } from 'react'
import { DockPointerContext } from '@/components/layout/dockPointer'

const MAGNIFY_RANGE = 110
const MAGNIFY_SCALE = 1.2

interface DockButtonProps {
  dockItemId: string
  label: string
  isOpen: boolean
  isFocused: boolean
  isMenuOpen: boolean
  onClick: () => void
  onToggleMenu: () => void
  contextMenu: ReactNode
  buttonClassName?: string
  children: ReactNode
}

// Ítem del dock: tooltip, magnificación según cercanía del mouse e indicador
export function DockButton({
  dockItemId,
  label,
  isOpen,
  isFocused,
  isMenuOpen,
  onClick,
  onToggleMenu,
  contextMenu,
  buttonClassName,
  children,
}: DockButtonProps) {
  const pointerX = useContext(DockPointerContext)
  const fallbackPointer = useMotionValue(Number.POSITIVE_INFINITY)
  const shouldReduceMotion = useReducedMotion()
  const wrapperRef = useRef<HTMLDivElement>(null)

  const distance = useTransform(pointerX ?? fallbackPointer, (x) => {
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect || !Number.isFinite(x)) return MAGNIFY_RANGE
    return x - (rect.left + rect.width / 2)
  })
  const targetScale = useTransform(
    distance,
    [-MAGNIFY_RANGE, 0, MAGNIFY_RANGE],
    [1, shouldReduceMotion ? 1 : MAGNIFY_SCALE, 1],
  )
  const scale = useSpring(targetScale, {
    stiffness: 420,
    damping: 32,
    mass: 0.4,
  })

  return (
    <div
      ref={wrapperRef}
      data-dock-item={dockItemId}
      className="group relative flex flex-col items-center"
    >
      {!isMenuOpen && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-11 whitespace-nowrap rounded-md border border-surface-border bg-void-50/90 px-2 py-0.5 text-xs font-medium text-ink opacity-0 shadow-window backdrop-blur-glass transition-opacity duration-150 group-hover:opacity-100 group-has-focus-visible:opacity-100"
        >
          {label}
        </span>
      )}

      {contextMenu}

      <motion.button
        type="button"
        onClick={onClick}
        onContextMenu={(event) => {
          event.preventDefault()
          onToggleMenu()
        }}
        aria-label={label}
        aria-pressed={isFocused}
        style={{ scale, originY: 1 }}
        whileTap={{ scale: 0.94 }}
        className={`relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-icon border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          isFocused
            ? 'border-surface-border-hover bg-surface-active'
            : 'border-surface-border bg-surface hover:border-surface-border-hover hover:bg-surface-hover'
        } ${buttonClassName ?? ''}`}
      >
        {children}
      </motion.button>

      {/* Enfocada: píldora de acento · abierta: punto · cerrada: nada */}
      <span
        aria-hidden="true"
        className={`mt-1 h-1 rounded-full transition-all duration-200 ${
          isFocused
            ? 'w-3 bg-accent shadow-accent-glow'
            : isOpen
              ? 'w-1 bg-ink-muted/70'
              : 'w-1 opacity-0'
        }`}
      />
    </div>
  )
}

export default DockButton
