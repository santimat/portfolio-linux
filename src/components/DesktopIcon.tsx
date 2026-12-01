import { useRef } from 'react'
import { Rnd } from 'react-rnd'

interface DesktopIconProps {
  label: string
  icon: string
  invert?: boolean
  position: { x: number; y: number }
  isSelected: boolean
  onSelect: () => void
  onOpen: () => void
  onDragMove: (position: { x: number; y: number }) => void
  onDragEnd: (position: { x: number; y: number }) => void
}

const DRAG_THRESHOLD = 4

export function DesktopIcon({
  label,
  icon,
  invert = false,
  position,
  isSelected,
  onSelect,
  onOpen,
  onDragMove,
  onDragEnd,
}: DesktopIconProps) {
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const didDragRef = useRef(false)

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
        onClick={(event) => {
          event.stopPropagation()
          onSelect()
        }}
        onDoubleClick={(event) => {
          event.stopPropagation()
          if (didDragRef.current) return
          onOpen()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            onOpen()
          }
        }}
        aria-label={`Abrir ${label}`}
        className="group flex h-22 w-22 cursor-pointer flex-col items-center justify-center gap-1.5 p-2 focus-visible:outline-none"
      >
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-icon border bg-surface bg-glass-panel p-2.5 shadow-dock backdrop-blur-glass transition-all duration-150 group-hover:scale-105 group-hover:border-surface-border-hover group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.4)] ${
            isSelected
              ? 'scale-105 border-surface-border-hover'
              : 'border-surface-border'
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
        <span className="w-full truncate text-center text-xs font-medium leading-tight text-ink drop-shadow-sm">
          {label}
        </span>
      </button>
    </Rnd>
  )
}

export default DesktopIcon
