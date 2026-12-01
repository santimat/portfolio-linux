import { useRef } from 'react'
import { useActiveApp } from '@/hooks/useActiveApp'
import { useSyncFavicon } from '@/hooks/useSyncFavicon'

interface AppIndicatorProps {
  className?: string
}

export function AppIndicator({ className }: AppIndicatorProps) {
  const { label, Icon, isDesktop } = useActiveApp()
  const iconRef = useRef<SVGSVGElement>(null)

  useSyncFavicon(iconRef, label)

  return (
    <div
      className={`flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-ink ${className ?? ''}`.trim()}
    >
      <Icon
        ref={iconRef}
        aria-hidden="true"
        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
          isDesktop ? 'text-ink-muted' : 'text-ink'
        }`}
        strokeWidth={2}
      />
      <span className="truncate tracking-tight">{label}</span>
    </div>
  )
}

export default AppIndicator
