import { Dock } from '@/components/layout/Dock'
import { MainView } from '@/components/layout/MainView'
import { TopPanel } from '@/components/layout/TopPanel'
import { useWindowShortcuts } from '@/hooks/useWindowShortcuts'

export function DesktopShell() {
  useWindowShortcuts()

  return (
    <>
      <TopPanel />
      <MainView />
      <Dock />
    </>
  )
}

export default DesktopShell
