import { useCallback, useEffect, useState } from 'react'
import i18n from '@/i18n'
import { usePlayerStore } from '@/stores/playerStore'

export type GameId =
  | 'stack-game'
  | 'sudoku-easy'
  | 'sudoku-medium'
  | 'sudoku-hard'

export interface GameScoreEntry {
  id: string
  game?: string
  name: string
  score: number
  updated_at: string
}

const API_ENDPOINT = '/api/stack-scores'

async function requestTopScores(game: GameId): Promise<GameScoreEntry[]> {
  const response = await fetch(
    `${API_ENDPOINT}?game=${encodeURIComponent(game)}`,
    { cache: 'no-store' },
  )
  const payload = (await response.json().catch(() => ({}))) as {
    items?: GameScoreEntry[]
    error?: string
  }

  if (!response.ok) {
    throw new Error(payload.error ?? i18n.t('games.leaderboard.loadError'))
  }

  return Array.isArray(payload.items) ? payload.items : []
}

export function useGameLeaderboard(game: GameId) {
  const playerName = usePlayerStore((state) => state.playerName)
  const savePlayerName = usePlayerStore((state) => state.savePlayerName)

  const [scoresByGame, setScoresByGame] = useState<
    Partial<Record<GameId, GameScoreEntry[]>>
  >({})
  const [loadedGames, setLoadedGames] = useState<Partial<Record<GameId, true>>>(
    {},
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const scores = scoresByGame[game] ?? []
  const isLoading = isRefreshing || !loadedGames[game]

  const fetchLeaderboard = useCallback(
    async (targetGame: GameId = game) => {
      setIsRefreshing(true)
      setError(null)
      try {
        const items = await requestTopScores(targetGame)
        setScoresByGame((prev) => ({ ...prev, [targetGame]: items }))
        setLoadedGames((prev) => ({ ...prev, [targetGame]: true }))
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : i18n.t('games.leaderboard.loadError'),
        )
      } finally {
        setIsRefreshing(false)
      }
    },
    [game],
  )

  useEffect(() => {
    let cancelled = false

    requestTopScores(game)
      .then((items) => {
        if (!cancelled) {
          setScoresByGame((prev) => ({ ...prev, [game]: items }))
          setLoadedGames((prev) => ({ ...prev, [game]: true }))
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadedGames((prev) => ({ ...prev, [game]: true }))
          setError(
            err instanceof Error
              ? err.message
              : i18n.t('games.leaderboard.loadError'),
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [game])

  const submitScore = useCallback(
    async (name: string, score: number, targetGame: GameId = game) => {
      const cleanedName = name.trim().replace(/\s+/g, ' ')
      if (cleanedName.length < 2 || score <= 0) return

      setIsSubmitting(true)
      setError(null)

      try {
        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: targetGame,
            name: cleanedName,
            score,
          }),
        })

        const payload = (await response.json().catch(() => ({}))) as {
          items?: GameScoreEntry[]
          error?: string
        }

        if (!response.ok) {
          throw new Error(payload.error ?? i18n.t('games.leaderboard.saveError'))
        }

        if (Array.isArray(payload.items)) {
          setScoresByGame((prev) => ({
            ...prev,
            [targetGame]: payload.items ?? [],
          }))
          setLoadedGames((prev) => ({ ...prev, [targetGame]: true }))
        } else {
          await fetchLeaderboard(targetGame)
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : i18n.t('games.leaderboard.saveError'),
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [fetchLeaderboard, game],
  )

  return {
    playerName,
    scores,
    isLoading,
    isSubmitting,
    error,
    savePlayerName,
    submitScore,
    fetchLeaderboard,
  }
}
