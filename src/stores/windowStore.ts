import type { LucideIcon } from 'lucide-react'
import { create } from 'zustand'
import i18n, { WINDOW_TITLE_KEYS } from '@/i18n'
import { useActiveAppStore } from '@/stores/activeAppStore'
import type { SnapZone } from '@/utils/snap'
import { playSound } from '@/utils/sound'

export interface WindowItem {
  id: string
  title: string
  icon?: LucideIcon
  isMinimized: boolean
  isMaximized: boolean
  snapZone: SnapZone | null
  zIndex: number
  defaultPosition?: { x: number; y: number }
  defaultSize?: { width: number; height: number }
  minWidth?: number
  minHeight?: number
  payload?: Record<string, unknown>
}

export interface OpenWindowInput {
  id: string
  title: string
  icon?: LucideIcon
  defaultPosition?: { x: number; y: number }
  defaultSize?: { width: number; height: number }
  minWidth?: number
  minHeight?: number
  initialSnapZone?: SnapZone | null
  payload?: Record<string, unknown>
  silent?: boolean
}

interface WindowState {
  windows: WindowItem[]
  focusedWindowId: string | null
  topZIndex: number
  snapPreview: SnapZone | null
  openWindow: (input: OpenWindowInput) => void
  closeWindow: (id: string) => void
  minimizeWindow: (id: string) => void
  toggleMaximizeWindow: (id: string) => void
  snapWindow: (id: string, zone: SnapZone | null) => void
  setSnapPreview: (zone: SnapZone | null) => void
  focusWindow: (id: string) => void
  unfocusAll: () => void
  refreshLocalizedTitles: () => void
}

function getTopVisibleWindow(windows: WindowItem[]): WindowItem | null {
  let top: WindowItem | null = null
  for (const win of windows) {
    if (win.isMinimized) continue
    if (!top || win.zIndex > top.zIndex) {
      top = win
    }
  }
  return top
}

function syncActiveApp(win: WindowItem | null) {
  const { setActiveApp, clearActiveApp } = useActiveAppStore.getState()
  if (win) {
    setActiveApp({ name: win.title, icon: win.icon })
  } else {
    clearActiveApp()
  }
}

export const useWindowStore = create<WindowState>((set, get) => ({
  windows: [],
  focusedWindowId: null,
  topZIndex: 10,
  snapPreview: null,

  openWindow: (input) => {
    const { windows, topZIndex } = get()
    const nextZ = topZIndex + 1
    const existing = windows.find((win) => win.id === input.id)

    if (existing) {
      const wasMinimized = existing.isMinimized
      const updatedWin: WindowItem = {
        ...existing,
        title: input.title,
        icon: input.icon ?? existing.icon,
        payload: input.payload ?? existing.payload,
        isMinimized: false,
        zIndex: nextZ,
      }
      set({
        windows: windows.map((win) => (win.id === input.id ? updatedWin : win)),
        focusedWindowId: input.id,
        topZIndex: nextZ,
      })
      syncActiveApp(updatedWin)
      if (wasMinimized && !input.silent) {
        playSound('open')
      }
      return
    }

    const initialSnap = input.initialSnapZone ?? null
    const newWin: WindowItem = {
      id: input.id,
      title: input.title,
      icon: input.icon,
      isMinimized: false,
      isMaximized: initialSnap === 'maximize',
      snapZone: initialSnap === 'maximize' ? null : initialSnap,
      zIndex: nextZ,
      defaultPosition: input.defaultPosition,
      defaultSize: input.defaultSize,
      minWidth: input.minWidth,
      minHeight: input.minHeight,
      payload: input.payload,
    }

    set({
      windows: [...windows, newWin],
      focusedWindowId: newWin.id,
      topZIndex: nextZ,
    })
    syncActiveApp(newWin)
    if (!input.silent) {
      playSound('open')
    }
  },

  closeWindow: (id) => {
    const { windows, focusedWindowId } = get()
    const remaining = windows.filter((win) => win.id !== id)

    if (focusedWindowId === id) {
      const nextFocus = getTopVisibleWindow(remaining)
      set({
        windows: remaining,
        focusedWindowId: nextFocus?.id ?? null,
      })
      syncActiveApp(nextFocus)
    } else {
      set({ windows: remaining })
    }
  },

  minimizeWindow: (id) => {
    const { windows, focusedWindowId } = get()
    const updated = windows.map((win) =>
      win.id === id ? { ...win, isMinimized: true } : win,
    )

    if (focusedWindowId === id) {
      const nextFocus = getTopVisibleWindow(updated)
      set({
        windows: updated,
        focusedWindowId: nextFocus?.id ?? null,
      })
      syncActiveApp(nextFocus)
    } else {
      set({ windows: updated })
    }
  },

  toggleMaximizeWindow: (id) => {
    const { windows, topZIndex } = get()
    const target = windows.find((win) => win.id === id)
    if (!target) return

    const nextZ = topZIndex + 1
    const updatedWin: WindowItem = {
      ...target,
      isMaximized: !target.isMaximized,
      snapZone: null,
      zIndex: nextZ,
    }

    set({
      windows: windows.map((win) => (win.id === id ? updatedWin : win)),
      focusedWindowId: id,
      topZIndex: nextZ,
    })
    syncActiveApp(updatedWin)
  },

  snapWindow: (id, zone) => {
    const { windows, topZIndex } = get()
    const target = windows.find((win) => win.id === id)
    if (!target) return

    const nextZ = topZIndex + 1
    const updatedWin: WindowItem = {
      ...target,
      isMaximized: zone === 'maximize',
      snapZone: zone === 'maximize' ? null : zone,
      zIndex: nextZ,
    }

    set({
      windows: windows.map((win) => (win.id === id ? updatedWin : win)),
      focusedWindowId: id,
      topZIndex: nextZ,
    })
    syncActiveApp(updatedWin)
  },

  setSnapPreview: (zone) => {
    if (get().snapPreview === zone) return
    set({ snapPreview: zone })
  },

  focusWindow: (id) => {
    const { windows, focusedWindowId, topZIndex } = get()
    const target = windows.find((win) => win.id === id)
    if (!target) return

    if (focusedWindowId === id && !target.isMinimized) {
      syncActiveApp(target)
      return
    }

    const wasMinimized = target.isMinimized
    const nextZ = topZIndex + 1
    const updatedWin: WindowItem = {
      ...target,
      isMinimized: false,
      zIndex: nextZ,
    }

    set({
      windows: windows.map((win) => (win.id === id ? updatedWin : win)),
      focusedWindowId: id,
      topZIndex: nextZ,
    })
    syncActiveApp(updatedWin)
    if (wasMinimized) {
      playSound('open')
    }
  },

  unfocusAll: () => {
    set({ focusedWindowId: null })
    syncActiveApp(null)
  },

  refreshLocalizedTitles: () => {
    const { windows, focusedWindowId } = get()
    if (windows.length === 0) return

    let changed = false
    const updated = windows.map((win) => {
      const key = WINDOW_TITLE_KEYS[win.id]
      if (!key) return win
      const nextTitle = i18n.t(key)
      if (nextTitle === win.title) return win
      changed = true
      return { ...win, title: nextTitle }
    })

    if (!changed) return

    set({ windows: updated })
    const focused =
      updated.find((win) => win.id === focusedWindowId && !win.isMinimized) ??
      getTopVisibleWindow(updated)
    syncActiveApp(focused)
  },
}))

i18n.on('languageChanged', () => {
  useWindowStore.getState().refreshLocalizedTitles()
})
