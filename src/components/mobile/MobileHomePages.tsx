import {
  Award,
  Folder,
  Gamepad2,
  Image,
  Info,
  type LucideIcon,
  MessageSquare,
  Palette,
} from 'lucide-react'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import certificateIcon from '@/assets/icons/certificate.svg'
import feedbackIcon from '@/assets/icons/feedback.svg'
import folderIcon from '@/assets/icons/folder.svg'
import gamesIcon from '@/assets/icons/games.svg'
import infoIcon from '@/assets/icons/info.svg'
import { MobileAppIcon } from '@/components/mobile/MobileAppIcon'
import { MobileFeaturedProjectWidget } from '@/components/mobile/MobileFeaturedProjectWidget'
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
  iconClassName?: string
  invert?: boolean
}

const PRIMARY_APPS: HomeAppConfig[] = [
  {
    id: 'projects',
    label: 'Proyectos',
    windowId: 'projects',
    windowTitle: 'Proyectos',
    windowIcon: Folder,
    iconSrc: folderIcon,
    iconClassName: 'h-8 w-8',
    invert: true,
  },
  {
    id: 'certificates',
    label: 'Certificados',
    windowId: 'certificates',
    windowTitle: 'Certificados',
    windowIcon: Award,
    iconSrc: certificateIcon,
    iconClassName: 'h-7 w-7',
    invert: true,
  },
  {
    id: 'feedback',
    label: 'Feedback',
    windowId: 'feedback',
    windowTitle: 'Feedback',
    windowIcon: MessageSquare,
    iconSrc: feedbackIcon,
    iconClassName: 'h-[29px] w-[29px]',
    invert: true,
  },
  {
    id: 'games',
    label: 'Juegos',
    windowId: 'games',
    windowTitle: 'Juegos',
    windowIcon: Gamepad2,
    iconSrc: gamesIcon,
    iconClassName: 'h-[30px] w-[30px]',
    invert: true,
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
    iconClassName: 'h-7 w-7',
    invert: true,
  },
  {
    id: 'appearance',
    label: 'Apariencia',
    windowId: 'appearance',
    windowTitle: 'Apariencia',
    windowIcon: Palette,
    iconClassName: 'h-[29px] w-[29px]',
  },
]

const PAGE_LABELS = ['Principal', 'Sistema y música'] as const
const APP_GRID_CLASS = 'grid grid-cols-4 gap-x-2 gap-y-5'
const PAGE_HINT_STORAGE_KEY = 'mobile-home-pages-hint-seen'

function hasSeenPageHint() {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(PAGE_HINT_STORAGE_KEY) === '1'
  } catch {
    return true
  }
}

function markPageHintSeen() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PAGE_HINT_STORAGE_KEY, '1')
  } catch {
    // Sin almacenamiento disponible
  }
}

interface MobileHomePagesProps {
  onOpenWallpaperPicker: () => void
}

export const MobileHomePages = memo(function MobileHomePages({
  onOpenWallpaperPicker,
}: MobileHomePagesProps) {
  const { openWindow } = useWindowActions()
  const { wallpaperTone } = useTheme()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const interactedRef = useRef(false)
  const [activePage, setActivePage] = useState(0)
  const [isPeeking, setIsPeeking] = useState(false)

  const overImageWallpaper = wallpaperTone === 'image'

  const dismissPageHint = useCallback(() => {
    interactedRef.current = true
    setIsPeeking(false)
    markPageHintSeen()
  }, [])

  // Primera visita: asoma brevemente el borde de la página 2 para indicar que hay más contenido
  useEffect(() => {
    if (hasSeenPageHint()) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markPageHintSeen()
      return
    }

    const startTimer = window.setTimeout(() => {
      if (interactedRef.current) return
      setIsPeeking(true)
    }, 900)

    return () => window.clearTimeout(startTimer)
  }, [])

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el || el.clientWidth === 0) return
    const nextPage = Math.round(el.scrollLeft / el.clientWidth)
    if (el.scrollLeft > 4 && !interactedRef.current) {
      dismissPageHint()
    }
    setActivePage(nextPage)
  }, [dismissPageHint])

  const goToPage = useCallback(
    (pageIndex: number) => {
      dismissPageHint()
      const el = scrollerRef.current
      if (!el) return
      el.scrollTo({
        left: pageIndex * el.clientWidth,
        behavior: 'smooth',
      })
    },
    [dismissPageHint],
  )

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Carrusel horizontal con snap por página */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onPointerDown={dismissPageHint}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Página 1: Principal — Hero + Proyecto destacado + Proyectos, Certificados, Feedback y Juegos */}
        <section
          aria-label="Pantalla principal"
          onAnimationEnd={isPeeking ? dismissPageHint : undefined}
          className={`flex w-full shrink-0 snap-center snap-always flex-col overflow-y-auto px-5 pb-3 pt-2 ${
            isPeeking ? 'mobile-page-peek' : ''
          }`}
        >
          <div className="mx-auto flex min-h-full w-full max-w-sm flex-col justify-between gap-5">
            <MobileHeroWidget />

            <MobileFeaturedProjectWidget />

            <div
              aria-label="Aplicaciones principales"
              className={APP_GRID_CLASS}
            >
              {PRIMARY_APPS.map((app) => (
                <MobileAppIcon
                  key={app.id}
                  label={app.label}
                  iconSrc={app.iconSrc}
                  iconClassName={app.iconClassName}
                  fallbackIcon={app.windowIcon}
                  invert={app.invert}
                  overImageWallpaper={overImageWallpaper}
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

        {/* Página 2: Música + Stack, Apariencia y Fondos (misma grilla de 4 columnas que la página 1) */}
        <section
          aria-label="Más aplicaciones"
          className={`flex w-full shrink-0 snap-center snap-always flex-col justify-start overflow-y-auto px-5 pb-4 pt-3 ${
            isPeeking ? 'mobile-page-peek' : ''
          }`}
        >
          <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
            <MobileMusicWidget />

            <div
              aria-label="Herramientas y ajustes"
              className={APP_GRID_CLASS}
            >
              {SECONDARY_APPS.map((app) => (
                <MobileAppIcon
                  key={app.id}
                  label={app.label}
                  iconSrc={app.iconSrc}
                  iconClassName={app.iconClassName}
                  fallbackIcon={app.windowIcon}
                  invert={app.invert}
                  overImageWallpaper={overImageWallpaper}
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
                iconClassName="h-[31px] w-[31px]"
                overImageWallpaper={overImageWallpaper}
                onClick={onOpenWallpaperPicker}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Indicador de páginas: área táctil >= 44×24 por página + nombre de la página activa */}
      <nav
        aria-label="Páginas del inicio"
        className="flex shrink-0 items-center justify-center pb-2.5 pt-1"
      >
        <div
          className={`inline-flex items-center rounded-full border p-0.5 backdrop-blur-md ${
            overImageWallpaper
              ? 'border-white/15 bg-black/45'
              : 'border-surface-border bg-surface/80'
          }`}
        >
          {PAGE_LABELS.map((label, index) => {
            const isCurrent = activePage === index
            return (
              <button
                key={label}
                type="button"
                onClick={() => goToPage(index)}
                aria-label={`Ir a ${label}`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`flex min-h-6 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isCurrent
                    ? overImageWallpaper
                      ? 'bg-white/15 text-white'
                      : 'bg-surface-active text-ink'
                    : overImageWallpaper
                      ? 'text-white/60 active:bg-white/10'
                      : 'text-ink-muted active:bg-surface-hover'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? `w-3.5 ${overImageWallpaper ? 'bg-white' : 'bg-ink'}`
                      : `w-1.5 ${
                          isPeeking
                            ? `scale-125 ${overImageWallpaper ? 'bg-white/85' : 'bg-ink/75'}`
                            : overImageWallpaper
                              ? 'bg-white/45'
                              : 'bg-ink/30'
                        }`
                  }`}
                />
                {isCurrent && (
                  <span className="whitespace-nowrap text-[11px] font-semibold leading-none tracking-tight">
                    {label}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
})

export default MobileHomePages
