import { Globe } from 'lucide-react'
import { useWindows } from '@/hooks/useWindows'

export interface OpenBrowserOptions {
  url: string
  title?: string
}

export const BROWSER_WINDOW_PREFIX = 'browser:'

export function useBrowserWindow() {
  const { openWindow } = useWindows()

  const openBrowser = ({ url, title }: OpenBrowserOptions) => {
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
  }

  return { openBrowser }
}
