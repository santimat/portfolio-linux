import {
  Award,
  Folder,
  Image,
  Info,
  Layers,
  type LucideIcon,
  MessageSquare,
  Palette,
} from 'lucide-react'
import { memo, useCallback, useRef, useState } from 'react'
import certificateIcon from '@/assets/icons/certificate.svg'
import feedbackIcon from '@/assets/icons/feedback.svg'
import folderIcon from '@/assets/icons/folder.svg'
import infoIcon from '@/assets/icons/info.svg'
import stackGameIcon from '@/assets/icons/stack-game.svg'
import { MobileAppIcon } from '@/components/mobile/MobileAppIcon'
import { MobileHeroWidget } from '@/components/mobile/MobileHeroWidget'
import { MobileMusicWidget } from '@/components/mobile/MobileMusicWidget'
import { useTheme } from '@/hooks/useTheme'
import { useWindowActions } from '@/hooks/useWindows'

interface HomeAppConfig {
  id: string
  label: string
  windowId: string
  windowTitle: string
  windowIcon: LucideIcon
  iconSrc?: string
  invert?: boolean
  accentGlow?: boolean
}

const PRIMARY_APPS: HomeAppConfig[] = [
  {
    id: 'projects',
    label: 'Proyectos',
    windowId: 'projects',
    windowTitle: 'Proyectos',
    windowIcon: Folder,
    iconSrc: folderIcon,
    invert: true,
  },
  {
    id: 'certificates',
    label: 'Certificados',
    windowId: 'certificates',
    windowTitle: 'Certificados',
    windowIcon: Award,
    iconSrc: certificateIcon,
    invert: true,
  },
  {
    id: 'stack-game',
    label: 'Stack Game',
    windowId: 'stack-game',
    windowTitle: 'Stack Game',
    windowIcon: Layers,
    iconSrc: stackGameIcon,
    invert: true,
    accentGlow: true,
  },
]

const SECONDARY_APPS: HomeAppConfig[] = [
  {
    id: 'stack',
    label: 'Stack',
    windowId: 'stack',
    windowTitle: 'Stack',
    windowIcon: Info,
    iconSrc: infoIcon,
    invert: true,
  },
  {
    id: 'feedback',
    label: 'Feedback',
    windowId: 'feedback',
    windowTitle: 'Feedback',
    windowIcon: MessageSquare,
    iconSrc: feedbackIcon,
    invert: true,
  },
  {
    id: 'appearance',
    label: 'Apariencia',
    windowId: 'appearance',
    windowTitle: 'Apariencia',
    windowIcon: Palette,
  },
]

const PAGE_LABELS = ['Principal', 'Sistema y música']

interface MobileHomePagesProps {
  onOpenWallpaperPicker: () => void
}

export const MobileHomePages = memo(function MobileHomePages({
  onOpenWallpaperPicker,
}: MobileHomePagesProps) {
  const { openWindow } = useWindowActions()
  const { wallpaperId } = useTheme()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activePage, setActivePage] = useState(0)

  const overDarkWallpaper = wallpaperId === 'spiderman'

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el || el.clientWidth === 0) return
    const nextPage = Math.round(el.scrollLeft / el.clientWidth)
    setActivePage(nextPage)
  }, [])

  const goToPage = useCallback((pageIndex: number) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({
      left: pageIndex * el.clientWidth,
      behavior: 'smooth',
    })
  }, [])

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Carrusel horizontal con snap por página */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Página 1: Principal — Hero visual + Proyectos, Certificados y Stack Game */}
        <section
          aria-label="Pantalla principal"
          className="flex w-full shrink-0 snap-center snap-always flex-col justify-start overflow-y-auto px-5 pb-4 pt-3"
        >
          <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
            <MobileHeroWidget />

            <div
              aria-label="Aplicaciones principales"
              className="grid grid-cols-3 gap-x-4 gap-y-6 px-1"
            >
              {PRIMARY_APPS.map((app) => (
                <MobileAppIcon
                  key={app.id}
                  label={app.label}
                  iconSrc={app.iconSrc}
                  fallbackIcon={app.windowIcon}
                  invert={app.invert}
                  featured
                  accentGlow={app.accentGlow}
                  overDarkWallpaper={overDarkWallpaper}
                  onClick={() =>
                    openWindow({
                      id: app.windowId,
                      title: app.windowTitle,
                      icon: app.windowIcon,
                    })
                  }
                />
              ))}
            </div>
          </div>
        </section>

        {/* Página 2: Música + Stack, Feedback, Apariencia y Fondos */}
        <section
          aria-label="Más aplicaciones"
          className="flex w-full shrink-0 snap-center snap-always flex-col justify-start overflow-y-auto px-5 pb-4 pt-3"
        >
          <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
            <MobileMusicWidget />

            <div
              aria-label="Herramientas y ajustes"
              className="grid grid-cols-4 gap-x-3 gap-y-5 px-1"
            >
              {SECONDARY_APPS.map((app) => (
                <MobileAppIcon
                  key={app.id}
                  label={app.label}
                  iconSrc={app.iconSrc}
                  fallbackIcon={app.windowIcon}
                  invert={app.invert}
                  overDarkWallpaper={overDarkWallpaper}
                  onClick={() =>
                    openWindow({
                      id: app.windowId,
                      title: app.windowTitle,
                      icon: app.windowIcon,
                    })
                  }
                />
              ))}

              <MobileAppIcon
                label="Fondos"
                fallbackIcon={Image}
                overDarkWallpaper={overDarkWallpaper}
                onClick={onOpenWallpaperPicker}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Indicador de páginas estilo iOS */}
      <nav
        aria-label="Páginas del inicio"
        className="flex shrink-0 items-center justify-center pb-3 pt-1"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface/80 px-3 py-1.5 backdrop-blur-md">
          {PAGE_LABELS.map((label, index) => {
            const isCurrent = activePage === index
            return (
              <button
                key={label}
                type="button"
                onClick={() => goToPage(index)}
                aria-label={`Ir a ${label}`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                  isCurrent
                    ? `w-4 ${overDarkWallpaper ? 'bg-white' : 'bg-ink'}`
                    : `w-1.5 ${overDarkWallpaper ? 'bg-white/40' : 'bg-ink/30'}`
                }`}
              />
            )
          })}
        </div>
      </nav>
    </div>
  )
})

export default MobileHomePages
