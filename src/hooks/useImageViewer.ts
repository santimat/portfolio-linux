import { Image as ImageIcon } from 'lucide-react'
import { useCallback } from 'react'
import { useWindowActions } from '@/hooks/useWindows'
import i18n from '@/i18n'

export interface OpenImageOptions {
  src: string
  alt?: string
  title?: string
}

export const IMAGE_VIEWER_PREFIX = 'image-viewer:'

const CHROME_WIDTH = 48
const CHROME_HEIGHT = 96
const MIN_WIDTH = 340
const MIN_HEIGHT = 260
const FALLBACK_SIZE = { width: 560, height: 520 }

function computeFittedWindowSize(naturalWidth: number, naturalHeight: number) {
  if (!naturalWidth || !naturalHeight || typeof window === 'undefined') {
    return FALLBACK_SIZE
  }

  const maxWindowWidth = Math.max(MIN_WIDTH, Math.floor(window.innerWidth * 0.82))
  const maxWindowHeight = Math.max(
    MIN_HEIGHT,
    Math.floor((window.innerHeight - 32) * 0.82),
  )

  const maxImgWidth = Math.max(120, maxWindowWidth - CHROME_WIDTH)
  const maxImgHeight = Math.max(120, maxWindowHeight - CHROME_HEIGHT)

  const scale = Math.min(
    1,
    maxImgWidth / naturalWidth,
    maxImgHeight / naturalHeight,
  )

  const fittedWidth = Math.round(naturalWidth * scale) + CHROME_WIDTH
  const fittedHeight = Math.round(naturalHeight * scale) + CHROME_HEIGHT

  return {
    width: Math.min(maxWindowWidth, Math.max(MIN_WIDTH, fittedWidth)),
    height: Math.min(maxWindowHeight, Math.max(MIN_HEIGHT, fittedHeight)),
  }
}

export function useImageViewer() {
  const { openWindow } = useWindowActions()

  const openImage = useCallback(
    ({ src, alt, title }: OpenImageOptions) => {
      const resolvedTitle = title ?? alt ?? i18n.t('common.image')

      const launch = (defaultSize: { width: number; height: number }) => {
        openWindow({
          id: `${IMAGE_VIEWER_PREFIX}${src}`,
          title: resolvedTitle,
          icon: ImageIcon,
          defaultSize,
          payload: {
            src,
            alt: alt ?? resolvedTitle,
          },
        })
      }

      const img = new Image()
      img.src = src

      if (img.complete && img.naturalWidth > 0) {
        launch(computeFittedWindowSize(img.naturalWidth, img.naturalHeight))
        return
      }

      img.onload = () => {
        launch(computeFittedWindowSize(img.naturalWidth, img.naturalHeight))
      }
      img.onerror = () => {
        launch(FALLBACK_SIZE)
      }
    },
    [openWindow],
  )

  return { openImage }
}
