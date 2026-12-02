import { useCallback, useEffect, useState } from 'react'

export interface StackScoreEntry {
  id: string
  name: string
  score: number
  updated_at: string
}

const PLAYER_NAME_KEY = 'portfolio-stack-game-player'
const BEST_SCORE_KEY = 'portfolio-stack-game-best'
const API_ENDPOINT = '/api/stack-scores'

function readStoredPlayerName(): string {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(PLAYER_NAME_KEY)?.trim() ?? ''
  } catch {
    return ''
  }
}

function saveStoredPlayerName(name: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PLAYER_NAME_KEY, name)
  } catch {
    // Ignorar errores de almacenamiento (modo privado / cuota)
  }
}

function readStoredBestScore(): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY)
    const parsed = raw ? Number.parseInt(raw, 10) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function saveStoredBestScore(score: number) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score))
  } catch {
    // Ignorar errores de almacenamiento (modo privado / cuota)
  }
}

async function requestTopScores(): Promise<StackScoreEntry[]> {
  const response = await fetch(API_ENDPOINT, { cache: 'no-store' })
  const payload = (await response.json().catch(() => ({}))) as {
    items?: StackScoreEntry[]
    error?: string
  }

  if (!response.ok) {
    throw new Error(payload.error ?? 'No se pudo cargar el Top 10.')
  }

  return Array.isArray(payload.items) ? payload.items : []
}

export function useStackLeaderboard() {
  const [playerName, setPlayerName] = useState<string>(readStoredPlayerName)
  const [bestScore, setBestScore] = useState<number>(readStoredBestScore)
  const [scores, setScores] = useState<StackScoreEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLeaderboard = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const items = await requestTopScores()
      setScores(items)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo cargar el Top 10.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    requestTopScores()
      .then((items) => {
        if (!cancelled) {
          setScores(items)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'No se pudo cargar el Top 10.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const savePlayerName = useCallback((rawName: string) => {
    const cleaned = rawName.trim().replace(/\s+/g, ' ')
    if (cleaned.length < 2) return false
    saveStoredPlayerName(cleaned)
    setPlayerName(cleaned)
    return true
  }, [])

  const recordLocalScore = useCallback((nextScore: number) => {
    let beatRecord = false
    setBestScore((prev) => {
      if (nextScore > prev) {
        beatRecord = true
        saveStoredBestScore(nextScore)
        return nextScore
      }
      return prev
    })
    return beatRecord
  }, [])

  const submitScore = useCallback(
    async (name: string, score: number) => {
      const cleanedName = name.trim().replace(/\s+/g, ' ')
      if (cleanedName.length < 2 || score <= 0) return

      setIsSubmitting(true)
      setError(null)

      try {
        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: cleanedName, score }),
        })

        const payload = (await response.json().catch(() => ({}))) as {
          items?: StackScoreEntry[]
          error?: string
        }

        if (!response.ok) {
          throw new Error(payload.error ?? 'No se pudo guardar tu récord.')
        }

        if (Array.isArray(payload.items)) {
          setScores(payload.items)
        } else {
          await fetchLeaderboard()
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'No se pudo guardar tu récord.',
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [fetchLeaderboard],
  )

  return {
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
  }
}
