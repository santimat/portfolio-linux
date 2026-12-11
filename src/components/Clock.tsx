import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getDateLocale } from '@/i18n'

interface ClockProps {
  className?: string
}

export function Clock({ className }: ClockProps) {
  const { i18n } = useTranslation()
  const [now, setNow] = useState(() => new Date())
  const locale = getDateLocale(i18n.resolvedLanguage)

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    [locale],
  )

  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    [locale],
  )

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
