import { Dock } from '@/components/layout/Dock'
import { MainView } from '@/components/layout/MainView'
import { TopPanel } from '@/components/layout/TopPanel'

export function DesktopShell() {
  return (
    <>
      <TopPanel />
      <MainView />
      <Dock />
    </>
  )
}

export default DesktopShell
