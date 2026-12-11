import { AnimatePresence } from 'framer-motion'
import { Folder, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DesktopIcons } from '@/components/DesktopIcons'
import { DesktopWallpaper } from '@/components/DesktopWallpaper'
import { MusicWidget } from '@/components/MusicWidget'
import { SnapPreviewOverlay } from '@/components/SnapPreviewOverlay'
import { Window } from '@/components/Window'
import { WindowContent } from '@/components/windows/WindowContent'
import { useWindows } from '@/hooks/useWindows'
import i18n from '@/i18n'
import { getInitialDesktopLayout } from '@/utils/initialLayout'
import { getWindowSizeConfig } from '@/utils/windowSizes'

export function MainView() {
  const { t } = useTranslation()
  const { windows, openWindow, unfocusAll } = useWindows()
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null)
  const hasOpenedInitialRef = useRef(false)

  useEffect(() => {
    if (hasOpenedInitialRef.current) return
    hasOpenedInitialRef.current = true

    const layout = getInitialDesktopLayout()

    // Proyectos se abre primero para que Sobre mí quede enfocada encima
    if (layout.projects) {
      openWindow({
        id: 'projects',
        title: i18n.t('windows.projects'),
        icon: Folder,
        defaultPosition: layout.projects.position,
        defaultSize: layout.projects.size,
        silent: true,
      })
    }
    openWindow({
      id: 'about',
      title: i18n.t('windows.about'),
      icon: User,
      defaultPosition: layout.about.position,
      defaultSize: layout.about.size,
      silent: true,
    })
  }, [openWindow])

  return (
    <main aria-label={t('desktop.ariaLabel')} className="relative h-dvh w-screen overflow-hidden bg-void bg-desktop-gradient pt-8 select-none">
      <DesktopWallpaper />

      <div
        className="relative z-10 h-full w-full"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setSelectedIconId(null)
            unfocusAll()
          }
        }}
      >
        <DesktopIcons
          selectedId={selectedIconId}
          onSelect={setSelectedIconId}
        />

        <MusicWidget />

        <SnapPreviewOverlay />

        <AnimatePresence>
          {windows.map((win) => {
            const sizeConfig = getWindowSizeConfig(win)

            return (
              <Window
                key={win.id}
                windowItem={win}
                initialSize={sizeConfig.initialSize}
                centerOnOpen={sizeConfig.centerOnOpen}
                minWidth={sizeConfig.minWidth}
                minHeight={sizeConfig.minHeight}
              >
                <WindowContent windowItem={win} />
              </Window>
            )
          })}
        </AnimatePresence>
      </div>
    </main>
  )
}

export default MainView
