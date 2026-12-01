import { memo } from 'react'
import type { FeedbackEntry } from '@/hooks/useFeedback'

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormatter.format(date)
}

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
  return (
    <li className="flex flex-col gap-2 rounded-icon border border-surface-border bg-surface p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-surface-border bg-void-50/70 text-[11px] font-medium text-ink"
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
          {formatDate(item.created_at)}
        </time>
      </div>

      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted">
        {item.message}
      </p>
    </li>
  )
})

export default FeedbackCard
