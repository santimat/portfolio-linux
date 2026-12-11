import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AppToaster } from '@/components/AppToaster'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import i18n from '@/i18n'
import { setupGlobalSounds } from '@/utils/sound'

const DesktopShell = lazy(() => import('@/components/layout/DesktopShell'))
const MobileShell = lazy(() => import('@/components/mobile/MobileShell'))

const MOBILE_MEDIA_QUERY = '(max-width: 767px)'

function AppShellFallback({ isMobile }: { isMobile: boolean }) {
  const { t } = useTranslation()

  if (isMobile) {
    return (
      <div
        aria-busy="true"
        aria-label={t('common.loadingPortfolio')}
        className="relative flex h-dvh w-screen flex-col justify-between overflow-hidden bg-void bg-desktop-gradient"
      >
        {/* Esqueleto de barra superior */}
        <header className="shrink-0 pt-[env(safe-area-inset-top,0px)] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))]">
          <div className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center gap-2">
            <span className="h-3 w-12 animate-pulse rounded bg-surface-active" />
            <span className="h-3 w-24 animate-pulse rounded bg-surface-active" />
            <span className="h-5 w-5 justify-self-end animate-pulse rounded-full bg-surface-active" />
          </div>
        </header>

        {/* Esqueleto de widgets principales */}
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-between gap-5 px-5 pb-3 pt-2">
          <div className="h-26 animate-pulse rounded-[26px] border border-surface-border bg-surface" />
          <div className="h-60 animate-pulse rounded-[26px] border border-surface-border bg-surface" />
          <div className="grid grid-cols-4 gap-x-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex flex-col items-center gap-2">
                <span className="h-15 w-15 animate-pulse rounded-tile border border-surface-border bg-surface" />
                <span className="h-2.5 w-12 animate-pulse rounded bg-surface-active" />
              </div>
            ))}
          </div>
        </div>

        {/* Esqueleto del dock inferior */}
        <div className="mx-auto flex w-full max-w-sm justify-center pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-3">
          <div className="inline-grid grid-cols-3 gap-4 rounded-[26px] border border-surface-border bg-surface px-5 py-3 shadow-dock">
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                className="h-14 w-14 animate-pulse rounded-tile border border-surface-border bg-surface-active"
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      aria-busy="true"
      aria-label={t('common.loadingDesktop')}
      className="relative flex h-dvh w-screen flex-col justify-between overflow-hidden bg-void bg-desktop-gradient"
    >
      <div className="h-8 w-full border-b border-surface-border bg-surface/60" />
      <div className="mx-auto mb-3 flex items-center gap-2 rounded-dock border border-surface-border bg-surface px-2.5 py-2 shadow-dock">
        {Array.from({ length: 4 }).map((_, index) => (
          <span
            key={index}
            className="h-11 w-11 animate-pulse rounded-icon border border-surface-border bg-surface-active"
          />
        ))}
      </div>
    </div>
  )
}

function App() {
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY)

  useEffect(() => setupGlobalSounds(), [])

  // En desktop la bienvenida aparece en la barra superior (TopPanel)
  useEffect(() => {
    if (!isMobile) return

    const timer = window.setTimeout(() => {
      toast(i18n.t('welcome.mobileTitle'), {
        id: 'welcome-portfolio',
        description: i18n.t('welcome.mobileDescription'),
        duration: 7000,
      })
    }, 350)

    return () => window.clearTimeout(timer)
  }, [isMobile])

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<AppShellFallback isMobile={isMobile} />}>
        {isMobile ? <MobileShell /> : <DesktopShell />}
      </Suspense>
      <AppToaster isMobile={isMobile} />
    </MotionConfig>
  )
}

export default App
