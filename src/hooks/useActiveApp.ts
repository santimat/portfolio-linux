import { Monitor } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { useActiveAppStore } from '@/stores/activeAppStore'

export function useActiveApp() {
  const { t } = useTranslation()
  const { activeApp, setActiveApp, clearActiveApp } = useActiveAppStore(
    useShallow((state) => ({
      activeApp: state.activeApp,
      setActiveApp: state.setActiveApp,
      clearActiveApp: state.clearActiveApp,
    })),
  )

  return {
    activeApp,
    label: activeApp?.name ?? t('common.desktop'),
    Icon: activeApp?.icon ?? Monitor,
    isDesktop: activeApp === null,
    setActiveApp,
    clearActiveApp,
  }
}
