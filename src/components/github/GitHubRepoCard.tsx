import { ExternalLink, GitFork, Star } from 'lucide-react'
import { memo } from 'react'
import type { GitHubRepo } from '@/hooks/useGitHubProfile'

interface GitHubRepoCardProps {
  repo: GitHubRepo
}

export const GitHubRepoCard = memo(function GitHubRepoCard({
  repo,
}: GitHubRepoCardProps) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col justify-between gap-2 rounded-icon border border-surface-border bg-surface p-3.5 transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium text-ink">{repo.name}</p>
          <ExternalLink
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ink-faint transition-colors group-hover:text-ink"
            strokeWidth={2}
          />
        </div>
        {repo.description && (
          <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
            {repo.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs text-ink-muted">
        {repo.language && (
          <span className="rounded-md border border-surface-border bg-void-50/70 px-2 py-0.5 text-[11px] text-ink">
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1 tabular-nums">
          <Star aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
          {repo.stargazers_count}
        </span>
        <span className="flex items-center gap-1 tabular-nums">
          <GitFork aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
          {repo.forks_count}
        </span>
      </div>
    </a>
  )
})

export default GitHubRepoCard
