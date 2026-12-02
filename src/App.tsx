import { lazy, Suspense, useEffect } from 'react'
import { toast } from 'sonner'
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      toast('Bienvenido al portfolio', {
        id: 'welcome-portfolio',
        description:
          'Reorganizá ventanas, entrá a las carpetas y no te olvides de dejar tu feedback',
        duration: 7000,
      })
      // Espera a que terminen de abrirse las ventanas iniciales
    }, 1100)

    return () => window.clearTimeout(timer)
  }, [])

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
