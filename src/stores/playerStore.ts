import { create } from 'zustand'

const PLAYER_NAME_KEY = 'portfolio-games-player'
const LEGACY_PLAYER_NAME_KEY = 'portfolio-stack-game-player'

function readStoredPlayerName(): string {
  if (typeof window === 'undefined') return ''
  try {
    const current = window.localStorage.getItem(PLAYER_NAME_KEY)?.trim()
    if (current) return current

    const legacy = window.localStorage.getItem(LEGACY_PLAYER_NAME_KEY)?.trim()
    if (legacy) {
      window.localStorage.setItem(PLAYER_NAME_KEY, legacy)
      return legacy
    }
    return ''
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

interface PlayerState {
  playerName: string
  savePlayerName: (rawName: string) => boolean
}

export const usePlayerStore = create<PlayerState>((set) => ({
  playerName: readStoredPlayerName(),

  savePlayerName: (rawName) => {
    const cleaned = rawName.trim().replace(/\s+/g, ' ')
    if (cleaned.length < 2 || cleaned.length > 24) return false
    saveStoredPlayerName(cleaned)
    set({ playerName: cleaned })
    return true
  },
}))
