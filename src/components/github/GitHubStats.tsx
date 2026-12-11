import { Users } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { GitHubUser } from '@/hooks/useGitHubProfile'

interface GitHubStatsProps {
  user: GitHubUser | null
  isLoading?: boolean
}

export const GitHubStats = memo(function GitHubStats({
  user,
  isLoading = false,
}: GitHubStatsProps) {
  const { t } = useTranslation()

  if (!user) {
    if (!isLoading) return null
    return (
      <div aria-hidden="true" className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-[62px] animate-pulse rounded-icon border border-surface-border bg-surface"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="min-w-0 rounded-icon border border-surface-border bg-surface px-2 py-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.public_repos}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          {t('github.stats.repos')}
        </p>
      </div>
      <div className="min-w-0 rounded-icon border border-surface-border bg-surface px-2 py-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.followers}
        </p>
        <p className="mt-0.5 flex items-center justify-center gap-1 truncate text-xs text-ink-muted">
          <Users aria-hidden="true" className="h-3 w-3 shrink-0" strokeWidth={2} />
          <span className="truncate">{t('github.stats.followers')}</span>
        </p>
      </div>
      <div className="min-w-0 rounded-icon border border-surface-border bg-surface px-2 py-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.following}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">
          {t('github.stats.following')}
        </p>
      </div>
    </div>
  )
})

export default GitHubStats
