import { Monitor } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useActiveAppStore } from '@/stores/activeAppStore'

const DEFAULT_APP_LABEL = 'Desktop'

export function useActiveApp() {
  const { activeApp, setActiveApp, clearActiveApp } = useActiveAppStore(
    useShallow((state) => ({
      activeApp: state.activeApp,
      setActiveApp: state.setActiveApp,
      clearActiveApp: state.clearActiveApp,
    })),
  )

  return {
    activeApp,
    label: activeApp?.name ?? DEFAULT_APP_LABEL,
    Icon: activeApp?.icon ?? Monitor,
    isDesktop: activeApp === null,
    setActiveApp,
    clearActiveApp,
  }
}
