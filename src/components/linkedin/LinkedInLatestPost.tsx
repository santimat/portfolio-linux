import { ArrowUpRight, Newspaper } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

interface LinkedInLatestPostProps {
  postUrl: string
}

export const LinkedInLatestPost = memo(function LinkedInLatestPost({
  postUrl,
}: LinkedInLatestPostProps) {
  const { t } = useTranslation()

  return (
    <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <Newspaper
          aria-hidden="true"
          className="h-4 w-4 text-ink-muted"
          strokeWidth={2}
        />
        <h3>{t('linkedin.latestPostHeading')}</h3>
      </div>

      <a
        href={postUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-3 rounded-lg border border-surface-border bg-void-50/50 px-3.5 py-3 transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">
            {t('linkedin.viewLatestPost')}
          </p>
          <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">
            {postUrl}
          </p>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink"
          strokeWidth={2}
        />
      </a>
    </section>
  )
})

export default LinkedInLatestPost
