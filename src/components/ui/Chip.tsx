import type { ReactNode } from 'react'

interface ChipProps {
  children: ReactNode
  tone?: 'default' | 'muted'
  className?: string
}

export function Chip({
  children,
  tone = 'default',
  className = '',
}: ChipProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-surface-border bg-void-50/70 px-2.5 py-0.5 text-xs leading-snug ${
        tone === 'muted' ? 'text-ink-muted' : 'text-ink'
      } ${className}`}
    >
      {children}
    </span>
  )
}

export default Chip
