import { Info, Palette, Settings as SettingsIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PanelMenu } from '@/components/layout/PanelMenu'
import { useWindowActions } from '@/hooks/useWindows'

interface SettingsProps {
  className?: string
}

export function Settings({ className }: SettingsProps) {
  const { t } = useTranslation()
  const { openWindow } = useWindowActions()

  return (
    <PanelMenu
      label={t('settings.ariaLabel')}
      className={className}
      triggerClassName="w-6 justify-center"
      items={[
        {
          id: 'appearance',
          label: t('settings.appearance'),
          icon: Palette,
          onSelect: () =>
            openWindow({
              id: 'appearance',
              title: t('windows.appearance'),
              icon: Palette,
            }),
        },
        {
          id: 'stack',
          label: t('settings.siteStack'),
          icon: Info,
          onSelect: () =>
            openWindow({
              id: 'stack',
              title: t('windows.stack'),
              icon: Info,
            }),
        },
      ]}
    >
      <SettingsIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
    </PanelMenu>
  )
}

export default Settings
