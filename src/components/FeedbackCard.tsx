import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { FeedbackEntry } from '@/hooks/useFeedback'
import { getDateLocale } from '@/i18n'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

interface FeedbackCardProps {
  item: FeedbackEntry
}

export const FeedbackCard = memo(function FeedbackCard({
  item,
}: FeedbackCardProps) {
  const { i18n } = useTranslation()
  const locale = getDateLocale(i18n.resolvedLanguage)

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    [locale],
  )

  const parsedDate = new Date(item.created_at)
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? ''
    : dateFormatter.format(parsedDate)

  return (
    <li className="flex flex-col gap-2 rounded-icon border border-surface-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/15 text-xs font-semibold text-ink"
          >
            {getInitials(item.name)}
          </span>
          <span className="truncate text-sm font-medium text-ink">
            {item.name}
          </span>
        </div>
        <time
          dateTime={item.created_at}
          className="shrink-0 text-xs tabular-nums text-ink-faint"
        >
          {formattedDate}
        </time>
      </div>

      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted">
        {item.message}
      </p>
    </li>
  )
})

export default FeedbackCard
