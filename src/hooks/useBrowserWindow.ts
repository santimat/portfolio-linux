import { Globe } from 'lucide-react'
import { useCallback } from 'react'
import { useWindowActions } from '@/hooks/useWindows'

export interface OpenBrowserOptions {
  url: string
  title?: string
}

export const BROWSER_WINDOW_PREFIX = 'browser:'

export function useBrowserWindow() {
  const { openWindow } = useWindowActions()

  const openBrowser = useCallback(
    ({ url, title }: OpenBrowserOptions) => {
      const resolvedTitle = title ?? url
      openWindow({
        id: `${BROWSER_WINDOW_PREFIX}${url}`,
        title: resolvedTitle,
        icon: Globe,
        payload: {
          url,
          title: resolvedTitle,
        },
      })
    },
    [openWindow],
  )

  return { openBrowser }
}
