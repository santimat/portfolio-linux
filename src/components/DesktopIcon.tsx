import { type KeyboardEvent, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Rnd } from 'react-rnd'

export type IconDirection = 'up' | 'down' | 'left' | 'right'

interface DesktopIconProps {
  id: string
  label: string
  icon: string
  invert?: boolean
  position: { x: number; y: number }
  isSelected: boolean
  isTabStop: boolean
  onSelect: () => void
  onOpen: () => void
  onNavigate: (direction: IconDirection) => void
  onDragMove: (position: { x: number; y: number }) => void
  onDragEnd: (position: { x: number; y: number }) => void
}

const DRAG_THRESHOLD = 4

const ARROW_DIRECTIONS: Record<string, IconDirection> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

export function DesktopIcon({
  id,
  label,
  icon,
  invert = false,
  position,
  isSelected,
  isTabStop,
  onSelect,
  onOpen,
  onNavigate,
  onDragMove,
  onDragEnd,
}: DesktopIconProps) {
  const { t } = useTranslation()
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const didDragRef = useRef(false)

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      onOpen()
      return
    }

    const direction = ARROW_DIRECTIONS[event.key]
    if (direction) {
      event.preventDefault()
      onNavigate(direction)
    }
  }

  return (
    <Rnd
      bounds="parent"
      enableResizing={false}
      position={position}
      onDragStart={(_event, data) => {
        dragStartRef.current = { x: data.x, y: data.y }
        didDragRef.current = false
        onSelect()
      }}
      onDrag={(_event, data) => {
        if (dragStartRef.current) {
          const dx = Math.abs(data.x - dragStartRef.current.x)
          const dy = Math.abs(data.y - dragStartRef.current.y)
          if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
            didDragRef.current = true
          }
        }
        if (didDragRef.current) {
          onDragMove({ x: data.x, y: data.y })
        }
      }}
      onDragStop={(_event, data) => {
        const wasDrag = didDragRef.current
        dragStartRef.current = null
        if (wasDrag) {
          onDragEnd({ x: data.x, y: data.y })
        }
      }}
      style={{ zIndex: isSelected ? 2 : 1 }}
      className="pointer-events-auto"
    >
      <button
        type="button"
        data-desktop-icon={id}
        tabIndex={isTabStop ? 0 : -1}
        title={t('desktop.doubleClickToOpen')}
        onClick={(event) => {
          event.stopPropagation()
          onSelect()
        }}
        onFocus={onSelect}
        onDoubleClick={(event) => {
          event.stopPropagation()
          if (didDragRef.current) return
          onOpen()
        }}
        onKeyDown={handleKeyDown}
        aria-label={t('desktop.openApp', { label })}
        aria-pressed={isSelected}
        className={`group flex h-22 w-22 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-icon p-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent ${
          isSelected ? 'bg-surface-active' : 'hover:bg-surface-hover'
        }`}
      >
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-icon border bg-surface bg-glass-panel p-2.5 shadow-dock backdrop-blur-glass transition-colors duration-150 ${
            isSelected
              ? 'border-surface-border-hover'
              : 'border-surface-border group-hover:border-surface-border-hover'
          }`}
        >
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`h-full w-full object-contain ${
              invert ? 'icon-adaptive' : ''
            }`}
          />
        </span>
        <span
          className={`max-w-full truncate rounded px-1.5 text-center text-xs font-medium leading-[18px] transition-colors duration-150 ${
            isSelected
              ? 'bg-accent text-white'
              : 'text-ink drop-shadow-sm'
          }`}
        >
          {label}
        </span>
      </button>
    </Rnd>
  )
}

export default DesktopIcon
