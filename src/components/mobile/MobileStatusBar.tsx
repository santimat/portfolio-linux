import { BatteryFull, Signal, Wifi } from 'lucide-react'
import { memo, useEffect, useState } from 'react'

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

interface MobileStatusBarProps {
  overDarkWallpaper?: boolean
}

export const MobileStatusBar = memo(function MobileStatusBar({
  overDarkWallpaper = false,
}: MobileStatusBarProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(interval)
  }, [])

  const toneClass = overDarkWallpaper
    ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
    : 'text-ink'

  return (
    <header
      className={`relative z-40 grid h-11 shrink-0 select-none grid-cols-3 items-center px-5 pt-1 text-xs font-semibold transition-colors ${toneClass}`}
    >
      <time
        dateTime={now.toISOString()}
        className="justify-self-start whitespace-nowrap tabular-nums tracking-tight"
      >
        {timeFormatter.format(now)}
      </time>

      {/* Dynamic Island pill */}
      <div
        aria-hidden="true"
        className="h-6 w-24 justify-self-center rounded-full border border-surface-border bg-black/85 shadow-glass-inset"
      />

      <div
        aria-hidden="true"
        className="flex items-center gap-1.5 justify-self-end"
      >
        <Signal className="h-3.5 w-3.5" strokeWidth={2.2} />
        <Wifi className="h-3.5 w-3.5" strokeWidth={2.2} />
        <BatteryFull className="h-4 w-4" strokeWidth={2} />
      </div>
    </header>
  )
})

export default MobileStatusBar
