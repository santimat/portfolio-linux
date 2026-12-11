import { ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowActions, useWindowStatus } from '@/hooks/useWindows'

interface ImageViewerWindowProps {
  windowId: string
  src: string
  alt: string
}

const ZOOM_SCALE = 2

export function ImageViewerWindow({ windowId, src, alt }: ImageViewerWindowProps) {
  const { t } = useTranslation()
  const [isZoomed, setIsZoomed] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const { isFocused } = useWindowStatus(windowId)
  const { closeWindow } = useWindowActions()

  // Esc cierra el visor si es la ventana enfocada (o saca el zoom primero)
  useEffect(() => {
    if (!isFocused) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (isZoomed) {
        setIsZoomed(false)
      } else {
        closeWindow(windowId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFocused, isZoomed, closeWindow, windowId])

  // Al hacer zoom, centra la vista en el punto donde se hizo clic
  const handleToggleZoom = (event: React.MouseEvent<HTMLImageElement>) => {
    const scroller = scrollerRef.current
    const nextZoomed = !isZoomed
    setIsZoomed(nextZoomed)
    if (!scroller || !nextZoomed) return

    const rect = event.currentTarget.getBoundingClientRect()
    const ratioX = (event.clientX - rect.left) / rect.width
    const ratioY = (event.clientY - rect.top) / rect.height

    requestAnimationFrame(() => {
      scroller.scrollLeft = ratioX * scroller.scrollWidth - scroller.clientWidth / 2
      scroller.scrollTop = ratioY * scroller.scrollHeight - scroller.clientHeight / 2
    })
  }

  const ZoomIcon = isZoomed ? ZoomOut : ZoomIn

  return (
    <div className="relative flex-1">
      <div
        ref={scrollerRef}
        className={`absolute inset-0 overflow-auto rounded-icon border border-surface-border bg-void-50/40 ${
          isZoomed ? '' : 'flex items-center justify-center p-2'
        }`}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onClick={handleToggleZoom}
          style={isZoomed ? { width: `${ZOOM_SCALE * 100}%`, maxWidth: 'none' } : undefined}
          className={
            isZoomed
              ? 'block h-auto cursor-zoom-out'
              : 'max-h-full max-w-full cursor-zoom-in object-contain'
          }
        />
      </div>

      <button
        type="button"
        onClick={() => setIsZoomed((prev) => !prev)}
        aria-label={isZoomed ? t('imageViewer.zoomOut') : t('imageViewer.zoomIn')}
        aria-pressed={isZoomed}
        className="absolute bottom-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <ZoomIcon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  )
}

export default ImageViewerWindow
