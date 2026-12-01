import { useShallow } from 'zustand/react/shallow'
import { useWindowStore } from '@/stores/windowStore'

export type { OpenWindowInput, WindowItem } from '@/stores/windowStore'

export function useWindows() {
  return useWindowStore(
    useShallow((state) => ({
      windows: state.windows,
      focusedWindowId: state.focusedWindowId,
      openWindow: state.openWindow,
      closeWindow: state.closeWindow,
      minimizeWindow: state.minimizeWindow,
      toggleMaximizeWindow: state.toggleMaximizeWindow,
      snapWindow: state.snapWindow,
      setSnapPreview: state.setSnapPreview,
      focusWindow: state.focusWindow,
      unfocusAll: state.unfocusAll,
    })),
  )
}

export function useWindowActions() {
  return useWindowStore(
    useShallow((state) => ({
      openWindow: state.openWindow,
      closeWindow: state.closeWindow,
      minimizeWindow: state.minimizeWindow,
      toggleMaximizeWindow: state.toggleMaximizeWindow,
      snapWindow: state.snapWindow,
      setSnapPreview: state.setSnapPreview,
      focusWindow: state.focusWindow,
      unfocusAll: state.unfocusAll,
    })),
  )
}

export function useSnapPreview() {
  return useWindowStore((state) => state.snapPreview)
}

export function useHasVisibleWindows() {
  return useWindowStore((state) =>
    state.windows.some((win) => !win.isMinimized),
  )
}

export function useWindowStatus(id: string) {
  return useWindowStore(
    useShallow((state) => {
      const target = state.windows.find((win) => win.id === id)
      return {
        isOpen: Boolean(target),
        isFocused: state.focusedWindowId === id && !target?.isMinimized,
      }
    }),
  )
}
