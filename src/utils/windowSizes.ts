import { BROWSER_WINDOW_PREFIX } from '@/hooks/useBrowserWindow'
import { IMAGE_VIEWER_PREFIX } from '@/hooks/useImageViewer'
import type { WindowItem } from '@/hooks/useWindows'

export interface WindowSizeConfig {
  initialSize: { width: number; height: number }
  centerOnOpen?: boolean
  minWidth?: number
  minHeight?: number
}

export function getWindowSizeConfig(win: WindowItem): WindowSizeConfig {
  if (win.id.startsWith(IMAGE_VIEWER_PREFIX)) {
    return {
      initialSize: win.defaultSize ?? { width: 560, height: 520 },
      centerOnOpen: true,
    }
  }

  if (win.id.startsWith(BROWSER_WINDOW_PREFIX)) {
    return {
      initialSize: { width: 960, height: 640 },
    }
  }

  switch (win.id) {
    case 'about':
      return {
        initialSize: { width: 900, height: 530 },
        centerOnOpen: true,
      }
    case 'appearance':
      return {
        initialSize: { width: 560, height: 600 },
      }
    case 'stack':
      return {
        initialSize: { width: 600, height: 630 },
        centerOnOpen: true,
      }
    case 'games':
      return {
        initialSize: { width: 560, height: 440 },
        centerOnOpen: true,
      }
    case 'stack-game':
      return {
        initialSize: { width: 480, height: 600 },
        centerOnOpen: true,
      }
    case 'sudoku':
      return {
        initialSize: { width: 520, height: 660 },
        minWidth: 380,
        minHeight: 540,
        centerOnOpen: true,
      }
    case 'projects':
      return {
        initialSize: { width: 680, height: 460 },
      }
    case 'certificates':
      return {
        initialSize: { width: 720, height: 460 },
      }
    case 'feedback':
      return {
        initialSize: { width: 580, height: 540 },
      }
    case 'social-github':
      return {
        initialSize: { width: 680, height: 540 },
      }
    case 'social-linkedin':
      return {
        initialSize: { width: 620, height: 500 },
      }
    case 'social-x':
      return {
        initialSize: { width: 580, height: 580 },
      }
    default:
      return {
        initialSize: { width: 560, height: 420 },
      }
  }
}
