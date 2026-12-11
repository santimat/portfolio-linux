import { ArrowUpRight, Grid3x3, Layers, type LucideIcon, Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import stackGameIcon from '@/assets/icons/stack-game.svg'
import sudokuIcon from '@/assets/icons/sudoku.svg'
import stackGamePreview from '@/assets/img/games/stack-game.jpg'
import sudokuPreview from '@/assets/img/games/sudoku.jpg'
import { FolderBar } from '@/components/FolderBar'
import { Chip } from '@/components/ui/Chip'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { useGameLeaderboard } from '@/hooks/useGameLeaderboard'
import { useWindowActions } from '@/hooks/useWindows'

interface GameItem {
  id: string
  nameKey: 'windows.stackGame' | 'windows.sudoku'
  descriptionKey: 'games.items.stackGame.description' | 'games.items.sudoku.description'
  tagsKey: 'games.items.stackGame.tags' | 'games.items.sudoku.tags'
  windowId: string
  windowIcon: LucideIcon
  iconSrc: string
  preview: string
}

const GAMES: GameItem[] = [
  {
    id: 'stack-game',
    nameKey: 'windows.stackGame',
    descriptionKey: 'games.items.stackGame.description',
    tagsKey: 'games.items.stackGame.tags',
    windowId: 'stack-game',
    windowIcon: Layers,
    iconSrc: stackGameIcon,
    preview: stackGamePreview,
  },
  {
    id: 'sudoku',
    nameKey: 'windows.sudoku',
    descriptionKey: 'games.items.sudoku.description',
    tagsKey: 'games.items.sudoku.tags',
    windowId: 'sudoku',
    windowIcon: Grid3x3,
    iconSrc: sudokuIcon,
    preview: sudokuPreview,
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
  const { t } = useTranslation()
  const { openWindow } = useWindowActions()
  const isMobile = useWindowVariant() === 'mobile'
  const stackBest = useStackPersonalBest()

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!isMobile && (
        <FolderBar
          path={t('games.folderPath')}
          count={GAMES.length}
          singular={t('games.singular')}
          plural={t('games.plural')}
        />
      )}

      <div
        className={
          isMobile
            ? 'flex flex-col gap-3.5'
            : 'grid grid-cols-1 gap-3 @[440px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]'
        }
      >
        {GAMES.map((game) => {
          const personalBest = game.id === 'stack-game' ? stackBest : null
          const gameName = t(game.nameKey)
          const tags = t(game.tagsKey, { returnObjects: true }) as string[]

          return (
            <button
              key={game.id}
              type="button"
              onClick={() =>
                openWindow({
                  id: game.windowId,
                  title: gameName,
                  icon: game.windowIcon,
                })
              }
              className={`group relative flex cursor-pointer flex-col overflow-hidden border border-surface-border bg-surface text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isMobile ? 'rounded-2xl' : 'rounded-icon'
              }`}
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
                  className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-opacity duration-150 ${
                    isMobile
                      ? 'opacity-90'
                      : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </span>
                {personalBest !== null && (
                  <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    <Trophy aria-hidden="true" className="h-3 w-3 text-state-warning" strokeWidth={2.2} />
                    {t('games.yourBest', { score: personalBest })}
                  </span>
                )}
              </div>

              <div className={`flex min-w-0 flex-1 flex-col gap-2 ${isMobile ? 'p-4' : 'p-3'}`}>
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-void-50/70 p-1">
                    <img
                      src={game.iconSrc}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      draggable={false}
                      className="icon-adaptive h-full w-full object-contain"
                    />
                  </span>
                  <p className={`truncate font-semibold text-ink ${isMobile ? 'text-base' : 'text-sm font-medium'}`}>
                    {gameName}
                  </p>
                </div>
                <p className={`leading-relaxed text-ink-muted ${isMobile ? 'text-sm' : 'line-clamp-2 text-xs'}`}>
                  {t(game.descriptionKey)}
                </p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <Chip tone="muted" className={isMobile ? '' : 'px-2 py-px text-[11px]'}>
                        {tag}
                      </Chip>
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
