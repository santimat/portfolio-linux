import type { LucideIcon } from 'lucide-react'
import { Award, Folder, Gamepad2, Info, MessageSquare } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import certificateIcon from '@/assets/icons/certificate.svg'
import feedbackIcon from '@/assets/icons/feedback.svg'
import folderIcon from '@/assets/icons/folder.svg'
import gamesIcon from '@/assets/icons/games.svg'
import infoIcon from '@/assets/icons/info.svg'
import { DesktopIcon, type IconDirection } from '@/components/DesktopIcon'
import { useWindowActions } from '@/hooks/useWindows'
import {
  DESKTOP_DOCK_RESERVE,
  DESKTOP_GRID_CELL_HEIGHT,
  DESKTOP_GRID_CELL_WIDTH,
  DESKTOP_GRID_PADDING_TOP,
  DESKTOP_GRID_PADDING_X,
} from '@/utils/desktopGrid'

interface DesktopItem {
  id: string
  titleKey: string
  windowId: string
  windowIcon: LucideIcon
  icon: string
  invert?: boolean
}

interface GridCell {
  col: number
  row: number
}

interface GridMetrics {
  cols: number
  rows: number
  cellWidth: number
  cellHeight: number
}

const DESKTOP_ITEMS: DesktopItem[] = [
  {
    id: 'stack',
    titleKey: 'windows.stack',
    windowId: 'stack',
    windowIcon: Info,
    icon: infoIcon,
    invert: true,
  },
  {
    id: 'projects',
    titleKey: 'windows.projects',
    windowId: 'projects',
    windowIcon: Folder,
    icon: folderIcon,
    invert: true,
  },
  {
    id: 'certificates',
    titleKey: 'windows.certificates',
    windowId: 'certificates',
    windowIcon: Award,
    icon: certificateIcon,
    invert: true,
  },
  {
    id: 'feedback',
    titleKey: 'windows.feedback',
    windowId: 'feedback',
    windowIcon: MessageSquare,
    icon: feedbackIcon,
    invert: true,
  },
  {
    id: 'games',
    titleKey: 'windows.games',
    windowId: 'games',
    windowIcon: Gamepad2,
    icon: gamesIcon,
    invert: true,
  },
]

const ICON_SIZE = 88
const TARGET_CELL_WIDTH = DESKTOP_GRID_CELL_WIDTH
const TARGET_CELL_HEIGHT = DESKTOP_GRID_CELL_HEIGHT
const PADDING_X = DESKTOP_GRID_PADDING_X
const PADDING_TOP = DESKTOP_GRID_PADDING_TOP
const DOCK_RESERVE = DESKTOP_DOCK_RESERVE

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function computeGridMetrics(width: number, height: number): GridMetrics {
  const usableWidth = Math.max(TARGET_CELL_WIDTH, width - PADDING_X * 2)
  const usableHeight = Math.max(
    TARGET_CELL_HEIGHT,
    height - PADDING_TOP - DOCK_RESERVE,
  )

  const cols = Math.max(1, Math.floor(usableWidth / TARGET_CELL_WIDTH))
  const rows = Math.max(1, Math.floor(usableHeight / TARGET_CELL_HEIGHT))

  return {
    cols,
    rows,
    cellWidth: usableWidth / cols,
    cellHeight: usableHeight / rows,
  }
}

function cellToPosition(cell: GridCell, grid: GridMetrics) {
  const col = clamp(cell.col, 0, grid.cols - 1)
  const row = clamp(cell.row, 0, grid.rows - 1)

  return {
    x: Math.round(PADDING_X + col * grid.cellWidth + (grid.cellWidth - ICON_SIZE) / 2),
    y: Math.round(PADDING_TOP + row * grid.cellHeight + (grid.cellHeight - ICON_SIZE) / 2),
  }
}

function positionToCell(
  position: { x: number; y: number },
  grid: GridMetrics,
): GridCell {
  const centerX = position.x + ICON_SIZE / 2 - PADDING_X
  const centerY = position.y + ICON_SIZE / 2 - PADDING_TOP

  return {
    col: clamp(Math.floor(centerX / grid.cellWidth), 0, grid.cols - 1),
    row: clamp(Math.floor(centerY / grid.cellHeight), 0, grid.rows - 1),
  }
}

// Ícono más cercano en la dirección pedida (prioriza la misma fila/columna)
function findNeighbor(
  fromId: string,
  direction: IconDirection,
  cells: Record<string, GridCell>,
): string | null {
  const from = cells[fromId]
  if (!from) return null

  let bestId: string | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const [id, cell] of Object.entries(cells)) {
    if (id === fromId) continue
    const dCol = cell.col - from.col
    const dRow = cell.row - from.row

    const primary =
      direction === 'up'
        ? -dRow
        : direction === 'down'
          ? dRow
          : direction === 'left'
            ? -dCol
            : dCol
    if (primary <= 0) continue

    const secondary =
      direction === 'up' || direction === 'down'
        ? Math.abs(dCol)
        : Math.abs(dRow)
    const score = primary + secondary * 2
    if (score < bestScore) {
      bestScore = score
      bestId = id
    }
  }

  return bestId
}

function getInitialCells(): Record<string, GridCell> {
  const cells: Record<string, GridCell> = {}
  DESKTOP_ITEMS.forEach((item, index) => {
    cells[item.id] = { col: 0, row: index }
  })
  return cells
}

interface DesktopIconsProps {
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export function DesktopIcons({ selectedId, onSelect }: DesktopIconsProps) {
  const { t } = useTranslation()
  const { openWindow } = useWindowActions()
  const containerRef = useRef<HTMLDivElement>(null)
  const [cells, setCells] = useState<Record<string, GridCell>>(getInitialCells)
  const [dropPreview, setDropPreview] = useState<GridCell | null>(null)
  const [grid, setGrid] = useState<GridMetrics>(() =>
    computeGridMetrics(
      typeof window !== 'undefined' ? window.innerWidth : 1280,
      typeof window !== 'undefined' ? window.innerHeight - 32 : 720,
    ),
  )

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const updateGrid = () => {
      const rect = element.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setGrid(computeGridMetrics(rect.width, rect.height))
      }
    }

    updateGrid()
    const observer = new ResizeObserver(updateGrid)
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const handleDrop = (itemId: string, rawPosition: { x: number; y: number }) => {
    const targetCell = positionToCell(rawPosition, grid)
    setDropPreview(null)

    setCells((prev) => {
      const currentCell = prev[itemId]
      const occupantEntry = Object.entries(prev).find(
        ([id, cell]) =>
          id !== itemId &&
          cell.col === targetCell.col &&
          cell.row === targetCell.row,
      )

      if (occupantEntry) {
        const [occupantId] = occupantEntry
        return {
          ...prev,
          [itemId]: targetCell,
          [occupantId]: currentCell,
        }
      }

      return {
        ...prev,
        [itemId]: targetCell,
      }
    })
  }

  const handleNavigate = (fromId: string, direction: IconDirection) => {
    const nextId = findNeighbor(fromId, direction, cells)
    if (!nextId) return
    onSelect(nextId)
    containerRef.current
      ?.querySelector<HTMLButtonElement>(`[data-desktop-icon="${nextId}"]`)
      ?.focus()
  }

  // Un solo ícono entra en el orden de tabulación (el seleccionado o el primero)
  const tabStopId =
    selectedId && DESKTOP_ITEMS.some((item) => item.id === selectedId)
      ? selectedId
      : DESKTOP_ITEMS[0]?.id

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={t('desktop.iconsAriaLabel')}
      className="pointer-events-none absolute inset-0 z-0"
    >
      {dropPreview && (
        <div
          aria-hidden="true"
          style={{
            left: PADDING_X + dropPreview.col * grid.cellWidth,
            top: PADDING_TOP + dropPreview.row * grid.cellHeight,
            width: grid.cellWidth,
            height: grid.cellHeight,
          }}
          className="pointer-events-none absolute p-1 transition-all duration-100"
        >
          <div className="h-full w-full rounded-icon border border-dashed border-surface-border-hover bg-surface/60 backdrop-blur-xs" />
        </div>
      )}

      {DESKTOP_ITEMS.map((item) => {
        const label = t(item.titleKey)
        return (
          <DesktopIcon
            key={item.id}
            id={item.id}
            label={label}
            icon={item.icon}
            invert={item.invert}
            position={cellToPosition(cells[item.id], grid)}
            isSelected={selectedId === item.id}
            isTabStop={tabStopId === item.id}
            onSelect={() => onSelect(item.id)}
            onNavigate={(direction) => handleNavigate(item.id, direction)}
            onDragMove={(rawPosition) => {
              setDropPreview(positionToCell(rawPosition, grid))
            }}
            onDragEnd={(rawPosition) => handleDrop(item.id, rawPosition)}
            onOpen={() => {
              onSelect(null)
              openWindow({
                id: item.windowId,
                title: label,
                icon: item.windowIcon,
              })
            }}
          />
        )
      })}
    </div>
  )
}

export default DesktopIcons
