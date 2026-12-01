import { AppToaster } from '@/components/AppToaster'
import { Dock } from '@/components/layout/Dock'
import { MainView } from '@/components/layout/MainView'
import { TopPanel } from '@/components/layout/TopPanel'

function App() {
  return (
    <>
      <TopPanel />
      <MainView />
      <Dock />
      <AppToaster />
    </>
  )
}

export default App
