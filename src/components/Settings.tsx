import { Info, Palette, Settings as SettingsIcon } from 'lucide-react'
import { PanelMenu } from '@/components/layout/PanelMenu'
import { useWindowActions } from '@/hooks/useWindows'

interface SettingsProps {
  className?: string
}

export function Settings({ className }: SettingsProps) {
  const { openWindow } = useWindowActions()

  return (
    <PanelMenu
      label="Configuración"
      className={className}
      triggerClassName="w-6 justify-center"
      items={[
        {
          id: 'appearance',
          label: 'Apariencia',
          icon: Palette,
          onSelect: () =>
            openWindow({ id: 'appearance', title: 'Apariencia', icon: Palette }),
        },
        {
          id: 'stack',
          label: 'Stack del sitio',
          icon: Info,
          onSelect: () =>
            openWindow({ id: 'stack', title: 'Stack', icon: Info }),
        },
      ]}
    >
      <SettingsIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
    </PanelMenu>
  )
}

export default Settings
