import { AnimatePresence } from 'framer-motion'
import { Folder, Info, User } from 'lucide-react'
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react'
import { DesktopIcons } from '@/components/DesktopIcons'
import { DesktopWallpaper } from '@/components/DesktopWallpaper'
import { SnapPreviewOverlay } from '@/components/SnapPreviewOverlay'
import { Window } from '@/components/Window'
import { AboutWindow } from '@/components/windows/AboutWindow'
import { InfoWindow } from '@/components/windows/InfoWindow'
import { ProjectsWindow } from '@/components/windows/ProjectsWindow'
import { BROWSER_WINDOW_PREFIX } from '@/hooks/useBrowserWindow'
import { IMAGE_VIEWER_PREFIX } from '@/hooks/useImageViewer'
import { useWindows, type WindowItem } from '@/hooks/useWindows'

const AppearanceWindow = lazy(
  () => import('@/components/windows/AppearanceWindow'),
)
const BrowserWindow = lazy(() => import('@/components/windows/BrowserWindow'))
const CertificatesWindow = lazy(
  () => import('@/components/windows/CertificatesWindow'),
)
const GitHubWindow = lazy(() => import('@/components/windows/GitHubWindow'))
const ImageViewerWindow = lazy(
  () => import('@/components/windows/ImageViewerWindow'),
)
const LinkedInWindow = lazy(() => import('@/components/windows/LinkedInWindow'))
const XWindow = lazy(() => import('@/components/windows/XWindow'))

interface WindowConfig {
  content: ReactNode
  initialSize: { width: number; height: number }
  centerOnOpen?: boolean
  minWidth?: number
  minHeight?: number
}

function WindowLoadingFallback() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-surface-border border-t-ink-muted" />
    </div>
  )
}

function getWindowConfig(win: WindowItem): WindowConfig | null {
  if (win.id.startsWith(IMAGE_VIEWER_PREFIX)) {
    const src = typeof win.payload?.src === 'string' ? win.payload.src : ''
    const alt =
      typeof win.payload?.alt === 'string' ? win.payload.alt : win.title
    if (!src) return null

    return {
      content: <ImageViewerWindow src={src} alt={alt} />,
      initialSize: win.defaultSize ?? { width: 560, height: 520 },
      centerOnOpen: true,
    }
  }

  if (win.id.startsWith(BROWSER_WINDOW_PREFIX)) {
    const url = typeof win.payload?.url === 'string' ? win.payload.url : ''
    const title =
      typeof win.payload?.title === 'string' ? win.payload.title : win.title
    if (!url) return null

    return {
      content: <BrowserWindow url={url} title={title} />,
      initialSize: { width: 960, height: 640 },
    }
  }

  switch (win.id) {
    case 'about':
      return {
        content: <AboutWindow />,
        initialSize: { width: 900, height: 530 },
        centerOnOpen: true,
      }
    case 'appearance':
      return {
        content: <AppearanceWindow />,
        initialSize: { width: 540, height: 470 },
      }
    case 'info':
      return {
        content: <InfoWindow />,
        initialSize: { width: 600, height: 630 },
        centerOnOpen: true,
      }
    case 'projects':
      return {
        content: <ProjectsWindow />,
        initialSize: { width: 680, height: 460 },
      }
    case 'certificates':
      return {
        content: <CertificatesWindow />,
        initialSize: { width: 720, height: 460 },
      }
    case 'social-github':
      return {
        content: <GitHubWindow />,
        initialSize: { width: 680, height: 540 },
      }
    case 'social-linkedin':
      return {
        content: <LinkedInWindow />,
        initialSize: { width: 620, height: 500 },
      }
    case 'social-x':
      return {
        content: <XWindow />,
        initialSize: { width: 580, height: 580 },
      }
    default:
      return null
  }
}

export function MainView() {
  const { windows, openWindow, unfocusAll } = useWindows()
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null)
  const hasOpenedInitialRef = useRef(false)

  useEffect(() => {
    if (hasOpenedInitialRef.current) return
    hasOpenedInitialRef.current = true

    const desktopWidth = window.innerWidth
    const desktopHeight = window.innerHeight - 32
    const leftOffset = 128
    const rightMargin = Math.max(24, Math.round(desktopWidth * 0.09))
    const topMargin = 28
    const bottomMargin = 24
    const gap = 20

    const bentoWidth = Math.max(660, desktopWidth - leftOffset - rightMargin)
    const bentoHeight = Math.max(540, desktopHeight - topMargin - bottomMargin)

    const leftColWidth = Math.round(bentoWidth * 0.59)
    const rightColWidth = bentoWidth - leftColWidth - gap
    const projectsHeight = Math.min(
      270,
      Math.max(220, Math.round(bentoHeight * 0.28)),
    )
    const aboutHeight = bentoHeight - projectsHeight - gap
    const infoHeight = Math.min(
      bentoHeight,
      Math.max(520, Math.round(bentoHeight * 0.78)),
    )

    openWindow({
      id: 'projects',
      title: 'Proyectos',
      icon: Folder,
      defaultPosition: { x: leftOffset, y: topMargin },
      defaultSize: { width: leftColWidth, height: projectsHeight },
    })
    openWindow({
      id: 'info',
      title: 'Info',
      icon: Info,
      defaultPosition: { x: leftOffset + leftColWidth + gap, y: topMargin },
      defaultSize: { width: rightColWidth, height: infoHeight },
    })
    openWindow({
      id: 'about',
      title: 'Sobre mí',
      icon: User,
      defaultPosition: { x: leftOffset, y: topMargin + projectsHeight + gap },
      defaultSize: { width: leftColWidth, height: aboutHeight },
    })
  }, [openWindow])

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-void bg-desktop-gradient pt-8 select-none">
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

        <SnapPreviewOverlay />

        <AnimatePresence>
          {windows.map((win) => {
            const config = getWindowConfig(win)
            if (!config) return null

            return (
              <Window
                key={win.id}
                windowItem={win}
                initialSize={config.initialSize}
                centerOnOpen={config.centerOnOpen}
                minWidth={config.minWidth}
                minHeight={config.minHeight}
              >
                <Suspense fallback={<WindowLoadingFallback />}>
                  {config.content}
                </Suspense>
              </Window>
            )
          })}
        </AnimatePresence>
      </div>
    </main>
  )
}

export default MainView
