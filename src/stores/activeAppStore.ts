import type { LucideIcon } from 'lucide-react'
import { create } from 'zustand'

export interface ActiveApp {
  name: string
  icon?: LucideIcon
}

export interface ActiveAppState {
  activeApp: ActiveApp | null
  setActiveApp: (app: ActiveApp | null) => void
  clearActiveApp: () => void
}

export const useActiveAppStore = create<ActiveAppState>((set) => ({
  activeApp: null,
  setActiveApp: (app) => set({ activeApp: app }),
  clearActiveApp: () => set({ activeApp: null }),
}))
