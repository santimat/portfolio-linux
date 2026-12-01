import { Monitor } from 'lucide-react'
import { useActiveAppStore } from '@/stores/activeAppStore'

const DEFAULT_APP_LABEL = 'Desktop'

export function useActiveApp() {
  const activeApp = useActiveAppStore((state) => state.activeApp)
  const setActiveApp = useActiveAppStore((state) => state.setActiveApp)
  const clearActiveApp = useActiveAppStore((state) => state.clearActiveApp)

  return {
    activeApp,
    label: activeApp?.name ?? DEFAULT_APP_LABEL,
    Icon: activeApp?.icon ?? Monitor,
    isDesktop: activeApp === null,
    setActiveApp,
    clearActiveApp,
  }
}
