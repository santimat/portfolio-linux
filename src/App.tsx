import { lazy, Suspense } from 'react'
import { AppToaster } from '@/components/AppToaster'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const DesktopShell = lazy(() => import('@/components/layout/DesktopShell'))
const MobileShell = lazy(() => import('@/components/mobile/MobileShell'))

const MOBILE_MEDIA_QUERY = '(max-width: 767px)'

function AppShellFallback() {
  return <div className="h-dvh w-screen bg-void bg-desktop-gradient" />
}

function App() {
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY)

  return (
    <>
      <Suspense fallback={<AppShellFallback />}>
        {isMobile ? <MobileShell /> : <DesktopShell />}
      </Suspense>
      <AppToaster />
    </>
  )
}

export default App
