import { useEffect, useState } from 'react'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

interface ClockProps {
  className?: string
}

export function Clock({ className }: ClockProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formattedDate = dateFormatter.format(now)
  const formattedTime = timeFormatter.format(now)

  return (
    <time
      dateTime={now.toISOString()}
      className={`flex items-center justify-center gap-2 whitespace-nowrap tabular-nums tracking-tight ${className ?? ''}`.trim()}
    >
      <span className="capitalize text-ink-muted">{formattedDate}</span>
      <span aria-hidden="true" className="text-ink-faint">
        •
      </span>
      <span className="text-ink">{formattedTime}</span>
    </time>
  )
}

export default Clock
