import { User } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DesktopWallpaper } from '@/components/DesktopWallpaper'
import { MobileAppSheet } from '@/components/mobile/MobileAppSheet'
import { MobileDock } from '@/components/mobile/MobileDock'
import { MobileHomeGrid } from '@/components/mobile/MobileHomeGrid'
import { MobileMusicWidget } from '@/components/mobile/MobileMusicWidget'
import { MobileStatusBar } from '@/components/mobile/MobileStatusBar'
import { MobileWallpaperSheet } from '@/components/mobile/MobileWallpaperSheet'
import { useActiveApp } from '@/hooks/useActiveApp'
import { useSyncFavicon } from '@/hooks/useSyncFavicon'
import { useTheme } from '@/hooks/useTheme'
import { useWindowActions, useWindows } from '@/hooks/useWindows'

export function MobileShell() {
  const { openWindow } = useWindowActions()
  const { windows } = useWindows()
  const { wallpaperId } = useTheme()
  const { label, Icon } = useActiveApp()
  const iconRef = useRef<SVGSVGElement>(null)
  const hasOpenedInitialRef = useRef(false)
  const [isWallpaperOpen, setIsWallpaperOpen] = useState(false)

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

  const openWallpaperPicker = useCallback(() => {
    setIsWallpaperOpen(true)
  }, [])

  const closeWallpaperPicker = useCallback(() => {
    setIsWallpaperOpen(false)
  }, [])

  const hasOpenApp = windows.some((win) => !win.isMinimized)
  const overDarkWallpaper = wallpaperId === 'spiderman' && !hasOpenApp

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-void bg-desktop-gradient select-none">
      {/* Ícono oculto para mantener sincronizado el favicon y título en mobile */}
      <Icon ref={iconRef} aria-hidden="true" className="hidden" />

      <DesktopWallpaper />

      <MobileStatusBar overDarkWallpaper={overDarkWallpaper} />

      {/* iOS Homescreen */}
      <main
        className={`relative z-10 flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-2 pt-3 transition-all duration-300 ${
          isWallpaperOpen
            ? 'pointer-events-none scale-[0.96] opacity-15'
            : 'scale-100 opacity-100'
        }`}
      >
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          <MobileMusicWidget />
          <MobileHomeGrid onOpenWallpaperPicker={openWallpaperPicker} />
        </div>
      </main>

      <div
        className={`transition-all duration-300 ${
          isWallpaperOpen
            ? 'pointer-events-none translate-y-4 opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <MobileDock />

        {/* Home indicator en el Homescreen */}
        <div
          aria-hidden="true"
          className="relative z-20 flex shrink-0 justify-center pb-2"
        >
          <span
            className={`h-1 w-32 rounded-full ${
              overDarkWallpaper ? 'bg-white/45' : 'bg-ink/30'
            }`}
          />
        </div>
      </div>

      <MobileWallpaperSheet
        isOpen={isWallpaperOpen}
        onClose={closeWallpaperPicker}
      />

      <MobileAppSheet />
    </div>
  )
}

export default MobileShell
