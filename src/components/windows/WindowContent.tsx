import { lazy, Suspense } from 'react'
import { AboutWindow } from '@/components/windows/AboutWindow'
import { ProjectsWindow } from '@/components/windows/ProjectsWindow'
import { StackWindow } from '@/components/windows/StackWindow'
import { WindowLoadingFallback } from '@/components/windows/WindowLoadingFallback'
import {
  type WindowVariant,
  WindowVariantProvider,
} from '@/components/windows/windowVariant'
import { BROWSER_WINDOW_PREFIX } from '@/hooks/useBrowserWindow'
import { IMAGE_VIEWER_PREFIX } from '@/hooks/useImageViewer'
import type { WindowItem } from '@/hooks/useWindows'

const AppearanceWindow = lazy(
  () => import('@/components/windows/AppearanceWindow'),
)
const BrowserWindow = lazy(() => import('@/components/windows/BrowserWindow'))
const CertificatesWindow = lazy(
  () => import('@/components/windows/CertificatesWindow'),
)
const FeedbackWindow = lazy(() => import('@/components/windows/FeedbackWindow'))
const GamesWindow = lazy(() => import('@/components/windows/GamesWindow'))
const GitHubWindow = lazy(() => import('@/components/windows/GitHubWindow'))
const ImageViewerWindow = lazy(
  () => import('@/components/windows/ImageViewerWindow'),
)
const LinkedInWindow = lazy(() => import('@/components/windows/LinkedInWindow'))
const StackGameWindow = lazy(
  () => import('@/components/windows/StackGameWindow'),
)
const SudokuWindow = lazy(() => import('@/components/windows/SudokuWindow'))
const XWindow = lazy(() => import('@/components/windows/XWindow'))

interface WindowContentProps {
  windowItem: WindowItem
  variant?: WindowVariant
}

export function WindowContent({
  windowItem,
  variant = 'desktop',
}: WindowContentProps) {
  let content = null

  if (windowItem.id.startsWith(IMAGE_VIEWER_PREFIX)) {
    const src =
      typeof windowItem.payload?.src === 'string' ? windowItem.payload.src : ''
    const alt =
      typeof windowItem.payload?.alt === 'string'
        ? windowItem.payload.alt
        : windowItem.title
    content = src ? (
      <ImageViewerWindow windowId={windowItem.id} src={src} alt={alt} />
    ) : null
  } else if (windowItem.id.startsWith(BROWSER_WINDOW_PREFIX)) {
    const url =
      typeof windowItem.payload?.url === 'string' ? windowItem.payload.url : ''
    const title =
      typeof windowItem.payload?.title === 'string'
        ? windowItem.payload.title
        : windowItem.title
    content = url ? <BrowserWindow url={url} title={title} /> : null
  } else {
    switch (windowItem.id) {
      case 'about':
        content = <AboutWindow />
        break
      case 'appearance':
        content = <AppearanceWindow />
        break
      case 'stack':
        content = <StackWindow />
        break
      case 'games':
        content = <GamesWindow />
        break
      case 'stack-game':
        content = <StackGameWindow />
        break
      case 'sudoku':
        content = <SudokuWindow />
        break
      case 'projects':
        content = <ProjectsWindow />
        break
      case 'certificates':
        content = <CertificatesWindow />
        break
      case 'feedback':
        content = <FeedbackWindow />
        break
      case 'social-github':
        content = <GitHubWindow />
        break
      case 'social-linkedin':
        content = <LinkedInWindow />
        break
      case 'social-x':
        content = <XWindow />
        break
      default:
        content = null
    }
  }

  if (!content) return null

  return (
    <WindowVariantProvider value={variant}>
      <Suspense fallback={<WindowLoadingFallback />}>{content}</Suspense>
    </WindowVariantProvider>
  )
}

export default WindowContent
