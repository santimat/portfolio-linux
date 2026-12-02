import { ArrowUpRight, Grid3x3, Layers, type LucideIcon, Trophy } from 'lucide-react'
import stackGameIcon from '@/assets/icons/stack-game.svg'
import sudokuIcon from '@/assets/icons/sudoku.svg'
import stackGamePreview from '@/assets/img/games/stack-game.jpg'
import sudokuPreview from '@/assets/img/games/sudoku.jpg'
import { FolderBar } from '@/components/FolderBar'
import { useGameLeaderboard } from '@/hooks/useGameLeaderboard'
import { useWindowActions } from '@/hooks/useWindows'

interface GameItem {
  id: string
  name: string
  description: string
  windowId: string
  windowTitle: string
  windowIcon: LucideIcon
  iconSrc: string
  preview: string
  tags: string[]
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
    preview: stackGamePreview,
    tags: ['3D', 'Top 10'],
  },
  {
    id: 'sudoku',
    name: 'Sudoku',
    description: 'Clásico rompecabezas 9×9 con dificultades, notas y pistas.',
    windowId: 'sudoku',
    windowTitle: 'Sudoku',
    windowIcon: Grid3x3,
    iconSrc: sudokuIcon,
    preview: sudokuPreview,
    tags: ['3 dificultades', 'Top 10'],
  },
]

// Récord del jugador en Stack Game, si figura en el Top 10
function useStackPersonalBest() {
  const { playerName, scores } = useGameLeaderboard('stack-game')
  if (!playerName) return null
  const entry = scores.find(
    (score) => score.name.toLowerCase() === playerName.toLowerCase(),
  )
  return entry ? entry.score : null
}

export function GamesWindow() {
  const { openWindow } = useWindowActions()
  const stackBest = useStackPersonalBest()

  return (
    <div className="flex flex-1 flex-col gap-4">
      <FolderBar
        path="~/Desktop/Juegos"
        count={GAMES.length}
        singular="juego"
        plural="juegos"
      />

      <div className="grid grid-cols-1 gap-3 @[440px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
        {GAMES.map((game) => {
          const personalBest = game.id === 'stack-game' ? stackBest : null

          return (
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
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-icon border border-surface-border bg-surface text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="relative aspect-16/10 w-full overflow-hidden border-b border-surface-border bg-void-50/60">
                <img
                  src={game.preview}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover transition-[filter] duration-200 group-hover:brightness-110"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </span>
                {personalBest !== null && (
                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    <Trophy aria-hidden="true" className="h-3 w-3 text-state-warning" strokeWidth={2.2} />
                    Tu récord: {personalBest}
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-void-50/70 p-1">
                    <img
                      src={game.iconSrc}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      draggable={false}
                      className="icon-adaptive h-full w-full object-contain"
                    />
                  </span>
                  <p className="truncate text-sm font-medium text-ink">
                    {game.name}
                  </p>
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {game.description}
                </p>
                <ul className="mt-auto flex flex-wrap gap-1 pt-1">
                  {game.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md border border-surface-border bg-void-50/70 px-2 py-px text-[11px] text-ink-muted"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default GamesWindow
