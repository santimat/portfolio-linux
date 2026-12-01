import { User } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { DesktopWallpaper } from '@/components/DesktopWallpaper'
import { MobileAppSheet } from '@/components/mobile/MobileAppSheet'
import { MobileDock } from '@/components/mobile/MobileDock'
import { MobileHomeGrid } from '@/components/mobile/MobileHomeGrid'
import { MobileMusicWidget } from '@/components/mobile/MobileMusicWidget'
import { MobileStatusBar } from '@/components/mobile/MobileStatusBar'
import { useActiveApp } from '@/hooks/useActiveApp'
import { useSyncFavicon } from '@/hooks/useSyncFavicon'
import { useWindowActions } from '@/hooks/useWindows'

export function MobileShell() {
  const { openWindow } = useWindowActions()
  const { label, Icon } = useActiveApp()
  const iconRef = useRef<SVGSVGElement>(null)
  const hasOpenedInitialRef = useRef(false)

  useSyncFavicon(iconRef, label)

  useEffect(() => {
    if (hasOpenedInitialRef.current) return
    hasOpenedInitialRef.current = true

    openWindow({
      id: 'about',
      title: 'Sobre mí',
      icon: User,
    })
  }, [openWindow])

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-void bg-desktop-gradient select-none">
      {/* Ícono oculto para mantener sincronizado el favicon y título en mobile */}
      <Icon ref={iconRef} aria-hidden="true" className="hidden" />

      <DesktopWallpaper />

      <MobileStatusBar />

      {/* iOS Homescreen */}
      <main className="relative z-10 flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-2 pt-3">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          <MobileMusicWidget />
          <MobileHomeGrid />
        </div>
      </main>

      <MobileDock />

      {/* Home indicator en el Homescreen */}
      <div
        aria-hidden="true"
        className="relative z-20 flex shrink-0 justify-center pb-2"
      >
        <span className="h-1 w-32 rounded-full bg-ink/30" />
      </div>

      <MobileAppSheet />
    </div>
  )
}

export default MobileShell
