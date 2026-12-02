import { useCallback, useState } from 'react'
import {
  type GameScoreEntry,
  useGameLeaderboard,
} from '@/hooks/useGameLeaderboard'

export type StackScoreEntry = GameScoreEntry

const BEST_SCORE_KEY = 'portfolio-stack-game-best'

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

export function useStackLeaderboard() {
  const leaderboard = useGameLeaderboard('stack-game')
  const [bestScore, setBestScore] = useState<number>(readStoredBestScore)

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

  return {
    ...leaderboard,
    bestScore,
    recordLocalScore,
  }
}
