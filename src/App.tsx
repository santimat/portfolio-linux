import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { toast } from 'sonner'
import { AppToaster } from '@/components/AppToaster'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { setupGlobalSounds } from '@/utils/sound'

const DesktopShell = lazy(() => import('@/components/layout/DesktopShell'))
const MobileShell = lazy(() => import('@/components/mobile/MobileShell'))

const MOBILE_MEDIA_QUERY = '(max-width: 767px)'

function AppShellFallback() {
  return <div className="h-dvh w-screen bg-void bg-desktop-gradient" />
}

function App() {
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY)

  useEffect(() => setupGlobalSounds(), [])

  // En desktop la bienvenida aparece en la barra superior (TopPanel)
  useEffect(() => {
    if (!isMobile) return

    const timer = window.setTimeout(() => {
      toast('Bienvenido al portfolio', {
        id: 'welcome-portfolio',
        description:
          'Reorganizá ventanas, entrá a las carpetas y no te olvides de dejar tu feedback',
        duration: 7000,
      })
    }, 350)

    return () => window.clearTimeout(timer)
  }, [isMobile])

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<AppShellFallback />}>
        {isMobile ? <MobileShell /> : <DesktopShell />}
      </Suspense>
      <AppToaster />
    </MotionConfig>
  )
}

export default App
