import { useWindowStore } from '@/stores/windowStore'

export function useWindows() {
  const windows = useWindowStore((state) => state.windows)
  const focusedWindowId = useWindowStore((state) => state.focusedWindowId)
  const snapPreview = useWindowStore((state) => state.snapPreview)
  const openWindow = useWindowStore((state) => state.openWindow)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow)
  const toggleMaximizeWindow = useWindowStore(
    (state) => state.toggleMaximizeWindow,
  )
  const snapWindow = useWindowStore((state) => state.snapWindow)
  const setSnapPreview = useWindowStore((state) => state.setSnapPreview)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const unfocusAll = useWindowStore((state) => state.unfocusAll)

  return {
    windows,
    focusedWindowId,
    snapPreview,
    openWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    snapWindow,
    setSnapPreview,
    focusWindow,
    unfocusAll,
  }
}
