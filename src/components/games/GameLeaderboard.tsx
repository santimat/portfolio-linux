import { RefreshCw, Trophy, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { GameScoreEntry } from '@/hooks/useGameLeaderboard'

interface GameLeaderboardProps {
  isOpen: boolean
  title?: string
  scores: GameScoreEntry[]
  currentPlayerName: string
  isLoading: boolean
  error: string | null
  formatScore?: (score: number) => string
  headerExtra?: ReactNode
  onRefresh: () => void
  onClose: () => void
}

function getRankBadgeClass(index: number) {
  if (index === 0) return 'border-amber-400/50 bg-amber-400/20 text-amber-300'
  if (index === 1) return 'border-slate-300/40 bg-slate-300/15 text-slate-200'
  if (index === 2) return 'border-orange-400/45 bg-orange-400/15 text-orange-300'
  return 'border-surface-border bg-surface text-ink-muted'
}

export function GameLeaderboard({
  isOpen,
  title = 'Top 10 Récords',
  scores,
  currentPlayerName,
  isLoading,
  error,
  formatScore = (score) => String(score),
  headerExtra,
  onRefresh,
  onClose,
}: GameLeaderboardProps) {
  if (!isOpen) return null

  const normalizedCurrent = currentPlayerName.trim().toLowerCase()

  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className="absolute inset-0 z-30 flex items-center justify-center bg-void/60 p-4 backdrop-blur-sm"
    >
      <section
        aria-label={title}
        className="flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-surface-border bg-void-50/95 shadow-window backdrop-blur-glass"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Trophy
              aria-hidden="true"
              className="h-4 w-4 text-accent"
              strokeWidth={2.2}
            />
            <h2 className="text-sm font-semibold text-ink">{title}</h2>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              aria-label="Actualizar ranking"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:opacity-50"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                strokeWidth={2}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ranking"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            >
              <X aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {headerExtra && (
          <div className="border-b border-surface-border px-4 py-2.5">
            {headerExtra}
          </div>
        )}

        {/* Lista */}
        <div className="flex-1 overflow-y-auto p-3">
          {error ? (
            <p className="rounded-xl border border-state-danger/30 bg-state-danger/10 p-3 text-center text-xs text-state-danger">
              {error}
            </p>
          ) : isLoading && scores.length === 0 ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-9 animate-pulse rounded-lg bg-surface"
                />
              ))}
            </div>
          ) : scores.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-muted">
              Todavía no hay récords registrados. ¡Sé el primero!
            </p>
          ) : (
            <ol className="flex flex-col gap-1.5">
              {scores.map((entry, index) => {
                const isCurrentUser =
                  normalizedCurrent.length > 0 &&
                  entry.name.trim().toLowerCase() === normalizedCurrent

                return (
                  <li
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                      isCurrentUser
                        ? 'border-accent/60 bg-accent/15 text-ink'
                        : 'border-surface-border/70 bg-surface/70 text-ink'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold ${getRankBadgeClass(index)}`}
                      >
                        {index + 1}
                      </span>
                      <span className="truncate font-medium">
                        {entry.name}
                        {isCurrentUser && (
                          <span className="ml-1.5 text-[10px] font-normal text-ink-muted">
                            (vos)
                          </span>
                        )}
                      </span>
                    </div>

                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-ink">
                      {formatScore(entry.score)}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </section>
    </div>
  )
}

export default GameLeaderboard
