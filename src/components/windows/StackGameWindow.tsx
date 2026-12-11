import { RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GameLeaderboard } from '@/components/games/GameLeaderboard'
import { PlayerNamePrompt } from '@/components/games/PlayerNamePrompt'
import {
  type GamePhase,
  StackGameEngine,
} from '@/components/stack-game/stackGameEngine'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { useStackLeaderboard } from '@/hooks/useStackLeaderboard'
import { useTheme } from '@/hooks/useTheme'

const RESTART_GUARD_MS = 350

export function StackGameWindow() {
  const { t } = useTranslation()
  const { currentAccent, resolvedTheme } = useTheme()
  const isMobile = useWindowVariant() === 'mobile'
  const {
    playerName,
    bestScore,
    scores,
    isLoading,
    isSubmitting,
    error,
    savePlayerName,
    recordLocalScore,
    submitScore,
    fetchLeaderboard,
  } = useStackLeaderboard()

  const canvasHostRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<StackGameEngine | null>(null)
  const gameOverAtRef = useRef(0)
  const scoreRef = useRef(0)
  const playerNameRef = useRef(playerName)
  const submitScoreRef = useRef(submitScore)
  const recordLocalScoreRef = useRef(recordLocalScore)

  const initialAccentRef = useRef(currentAccent.accent)
  const initialIsLightRef = useRef(resolvedTheme === 'light')

  const [phase, setPhase] = useState<GamePhase>('idle')
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [isNewRecord, setIsNewRecord] = useState(false)
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false)

  useEffect(() => {
    playerNameRef.current = playerName
  }, [playerName])

  useEffect(() => {
    submitScoreRef.current = submitScore
  }, [submitScore])

  useEffect(() => {
    recordLocalScoreRef.current = recordLocalScore
  }, [recordLocalScore])

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const engine = new StackGameEngine(
      host,
      initialAccentRef.current,
      initialIsLightRef.current,
      {
        onScoreChange: (nextScore, nextCombo) => {
          scoreRef.current = nextScore
          setScore(nextScore)
          setCombo(nextCombo)
          if (recordLocalScoreRef.current(nextScore)) {
            setIsNewRecord(true)
          }
        },
        onPhaseChange: (nextPhase) => {
          setPhase(nextPhase)
          if (nextPhase === 'gameover') {
            gameOverAtRef.current = performance.now()
            const finalScore = scoreRef.current
            const currentName = playerNameRef.current
            if (finalScore > 0 && currentName.length >= 2) {
              void submitScoreRef.current(currentName, finalScore)
            }
          } else if (nextPhase === 'playing') {
            scoreRef.current = 0
            setIsNewRecord(false)
          }
        },
      },
    )

    engineRef.current = engine

    return () => {
      engine.dispose()
      engineRef.current = null
    }
  }, [])

  // Sincroniza en vivo el color de acento y el tema con los bloques 3D
  useEffect(() => {
    engineRef.current?.setTheme(currentAccent.accent, resolvedTheme === 'light')
  }, [currentAccent.accent, resolvedTheme])

  const hasPlayerName = playerName.length >= 2
  const isBlocked = !hasPlayerName || isLeaderboardOpen

  const triggerAction = useCallback(() => {
    if (isBlocked) return
    const engine = engineRef.current
    if (!engine) return

    if (
      engine.getPhase() === 'gameover' &&
      performance.now() - gameOverAtRef.current < RESTART_GUARD_MS
    ) {
      return
    }

    engine.action()
  }, [isBlocked])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isBlocked) return
      if (event.code !== 'Space' || event.repeat) return

      const activeTag = document.activeElement?.tagName
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT'
      ) {
        return
      }

      event.preventDefault()
      triggerAction()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isBlocked, triggerAction])

  return (
    <div
      className={`relative flex h-full flex-1 flex-col overflow-hidden rounded-xl border border-surface-border bg-void/45 select-none ${
        isMobile ? 'min-h-[380px]' : 'min-h-[430px]'
      }`}
    >
      {/* Canvas 3D interactivo */}
      <div
        ref={canvasHostRef}
        onPointerDown={(event) => {
          if (event.button !== 0 || isBlocked) return
          triggerAction()
        }}
        className="absolute inset-0 cursor-pointer touch-manipulation"
      />

      {/* HUD superior */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between p-4">
        <div className="flex flex-col">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            {hasPlayerName ? playerName : t('games.stackGame.scoreLabel')}
          </span>
          <span className="text-4xl font-bold leading-none tabular-nums tracking-tight text-ink drop-shadow-sm">
            {score}
          </span>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-void-50/75 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-md">
              <span className="text-ink-muted">{t('games.stackGame.bestLabel')}</span>
              <span className="tabular-nums font-semibold">{bestScore}</span>
            </div>

            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => {
                setIsLeaderboardOpen(true)
                void fetchLeaderboard()
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-surface-border bg-void-50/75 px-3 text-xs font-medium text-ink backdrop-blur-md transition-colors hover:border-surface-border-hover hover:bg-surface-hover ${
                isMobile ? 'min-h-10 py-1.5' : 'px-2.5 py-1'
              }`}
            >
              <Trophy
                aria-hidden="true"
                className="h-3.5 w-3.5 text-accent"
                strokeWidth={2}
              />
              <span>{t('games.stackGame.top10')}</span>
            </button>
          </div>

          {combo >= 2 && phase === 'playing' && (
            <div className="pointer-events-none inline-flex items-center gap-1 rounded-full border border-accent/50 bg-accent/20 px-2.5 py-0.5 text-[11px] font-semibold text-ink backdrop-blur-md">
              <Sparkles aria-hidden="true" className="h-3 w-3" strokeWidth={2.2} />
              <span>{t('games.stackGame.perfect', { combo })}</span>
            </div>
          )}
        </div>
      </div>

      {/* Modal inicial para pedir el nombre (solo la primera vez) */}
      {!hasPlayerName && <PlayerNamePrompt onSubmit={savePlayerName} />}

      {/* Overlay inicial */}
      {hasPlayerName && phase === 'idle' && !isLeaderboardOpen && (
        <div className="pointer-events-none relative z-10 mt-auto flex flex-col items-center gap-2.5 pb-6 text-center">
          <div className="rounded-xl border border-surface-border bg-void-50/80 px-4 py-3 shadow-window backdrop-blur-md">
            <p className="text-sm font-semibold text-ink">
              {t('games.stackGame.title')}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {isMobile ? (
                t('games.stackGame.tapToStack')
              ) : (
                <>
                  {t('games.stackGame.pressPrefix')}
                  <kbd className="rounded border border-surface-border-hover bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
                    {t('games.stackGame.spaceKey')}
                  </kbd>
                  {t('games.stackGame.pressSuffix')}
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Overlay de Game Over */}
      {hasPlayerName && phase === 'gameover' && !isLeaderboardOpen && (
        <div
          onPointerDown={(event) => event.stopPropagation()}
          className="relative z-10 m-auto flex flex-col items-center"
        >
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-surface-border bg-void-50/85 px-6 py-5 text-center shadow-window backdrop-blur-glass">
            {isNewRecord && score > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-accent-glow">
                <Trophy aria-hidden="true" className="h-3 w-3" strokeWidth={2.2} />
                {t('games.stackGame.newRecord')}
              </span>
            )}

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                {t('games.stackGame.gameOver')}
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-ink">
                {t('games.stackGame.blocks', { count: score })}
              </p>
              {isSubmitting && (
                <p className="mt-1 text-[11px] text-ink-muted">
                  {t('games.stackGame.savingRecord')}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => engineRef.current?.restart()}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border-hover bg-accent px-4 text-xs font-semibold text-white shadow-accent-glow transition-transform hover:brightness-110 active:scale-95 ${
                  isMobile ? 'min-h-11 py-2.5 text-sm' : 'py-2'
                }`}
              >
                <RotateCcw
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                  strokeWidth={2.2}
                />
                <span>{t('games.stackGame.playAgain')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLeaderboardOpen(true)
                  void fetchLeaderboard()
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover ${
                  isMobile ? 'min-h-11 py-2.5 text-sm' : 'py-2'
                }`}
              >
                <Trophy
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-accent"
                  strokeWidth={2}
                />
                <span>{t('games.stackGame.top10')}</span>
              </button>
            </div>

            {!isMobile && (
              <span className="text-[11px] text-ink-faint">
                {t('games.stackGame.pressSpaceToRestart')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Hint discreto mientras jugás */}
      {hasPlayerName && phase === 'playing' && !isLeaderboardOpen && (
        <div className="pointer-events-none relative z-10 mt-auto pb-3 text-center">
          <span className="rounded-full bg-void-50/55 px-2.5 py-1 text-[11px] text-ink-muted backdrop-blur-xs">
            {isMobile
              ? t('games.stackGame.tapToDrop')
              : t('games.stackGame.spaceOrClickToDrop')}
          </span>
        </div>
      )}

      {/* Modal Top 10 */}
      <GameLeaderboard
        isOpen={isLeaderboardOpen}
        title={t('games.stackGame.leaderboardTitle')}
        scores={scores}
        currentPlayerName={playerName}
        isLoading={isLoading}
        error={error}
        onRefresh={() => {
          void fetchLeaderboard()
        }}
        onClose={() => setIsLeaderboardOpen(false)}
      />
    </div>
  )
}

export default StackGameWindow
