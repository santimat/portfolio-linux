import { Moon, Sun } from 'lucide-react'
import { memo, useEffect, useState } from 'react'
import { useTheme } from '@/hooks/useTheme'

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

interface MobileStatusBarProps {
  overImageWallpaper?: boolean
  activeLabel?: string
}

export const MobileStatusBar = memo(function MobileStatusBar({
  overImageWallpaper = false,
  activeLabel = 'Santino Maturo',
}: MobileStatusBarProps) {
  const [now, setNow] = useState(() => new Date())
  const { resolvedTheme, setThemeMode } = useTheme()

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(interval)
  }, [])

  const isDark = resolvedTheme === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'

  const toneClass = overImageWallpaper
    ? 'text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]'
    : 'text-ink [text-shadow:var(--label-shadow-pattern)]'

  return (
    <header
      className={`relative z-40 shrink-0 select-none pt-[env(safe-area-inset-top,0px)] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] text-xs font-semibold transition-colors ${toneClass}`}
    >
      <div className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center gap-2">
        <time
          dateTime={now.toISOString()}
          className="justify-self-start whitespace-nowrap tabular-nums tracking-tight"
        >
          {timeFormatter.format(now)}
        </time>

        <span className="justify-self-center whitespace-nowrap tracking-tight opacity-90">
          {activeLabel}
        </span>

        <button
          type="button"
          onClick={() => setThemeMode(nextTheme)}
          aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          title={isDark ? 'Tema claro' : 'Tema oscuro'}
          className="-mr-2.5 flex min-h-11 min-w-11 cursor-pointer items-center justify-center justify-self-end rounded-full transition-colors active:bg-surface-hover"
        >
          {isDark ? (
            <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
          ) : (
            <Moon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
          )}
        </button>
      </div>
    </header>
  )
})

export default MobileStatusBar
