import { FolderOpen, Grid3x3, Layers, type LucideIcon } from 'lucide-react'
import stackGameIcon from '@/assets/icons/stack-game.svg'
import sudokuIcon from '@/assets/icons/sudoku.svg'
import { useWindowActions } from '@/hooks/useWindows'

interface GameItem {
  id: string
  name: string
  description: string
  windowId: string
  windowTitle: string
  windowIcon: LucideIcon
  iconSrc: string
  invert?: boolean
}

const GAMES: GameItem[] = [
  {
    id: 'stack-game',
    name: 'Stack Game',
    description: 'Apilá bloques 3D con precisión y competí en el Top 10.',
    windowId: 'stack-game',
    windowTitle: 'Stack Game',
    windowIcon: Layers,
    iconSrc: stackGameIcon,
    invert: true,
  },
  {
    id: 'sudoku',
    name: 'Sudoku',
    description: 'Clásico rompecabezas 9×9 con dificultades, notas y pistas.',
    windowId: 'sudoku',
    windowTitle: 'Sudoku',
    windowIcon: Grid3x3,
    iconSrc: sudokuIcon,
    invert: true,
  },
]

export function GamesWindow() {
  const { openWindow } = useWindowActions()

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-2 rounded-icon border border-surface-border bg-surface px-3 py-2 text-xs text-ink-muted">
        <div className="flex items-center gap-2 font-mono">
          <FolderOpen
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
            strokeWidth={2}
          />
          <span>~/Desktop/Juegos</span>
        </div>
        <span>
          {GAMES.length} {GAMES.length === 1 ? 'juego' : 'juegos'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() =>
              openWindow({
                id: game.windowId,
                title: game.windowTitle,
                icon: game.windowIcon,
              })
            }
            className="group flex cursor-pointer flex-col items-start gap-2 rounded-icon border border-surface-border bg-surface p-3.5 text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
          >
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-surface-border bg-void-50/70 p-2 text-ink-muted transition-transform duration-150 group-hover:scale-105 group-hover:border-surface-border-hover">
              <img
                src={game.iconSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className={`h-full w-full object-contain ${
                  game.invert ? 'icon-adaptive' : ''
                }`}
              />
            </span>
            <div className="min-w-0 w-full">
              <p className="truncate text-sm font-medium text-ink">
                {game.name}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">
                {game.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default GamesWindow
