import { Users } from 'lucide-react'
import { memo } from 'react'
import type { GitHubUser } from '@/hooks/useGitHubProfile'

interface GitHubStatsProps {
  user: GitHubUser | null
}

export const GitHubStats = memo(function GitHubStats({
  user,
}: GitHubStatsProps) {
  if (!user) return null

  return (
    <div className="grid grid-cols-3 gap-2.5">
      <div className="rounded-icon border border-surface-border bg-surface p-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.public_repos}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">Repositorios</p>
      </div>
      <div className="rounded-icon border border-surface-border bg-surface p-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.followers}
        </p>
        <p className="mt-0.5 flex items-center justify-center gap-1 text-xs text-ink-muted">
          <Users aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
          <span>Seguidores</span>
        </p>
      </div>
      <div className="rounded-icon border border-surface-border bg-surface p-3 text-center">
        <p className="text-base font-semibold tabular-nums text-ink">
          {user.following}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">Siguiendo</p>
      </div>
    </div>
  )
})

export default GitHubStats
