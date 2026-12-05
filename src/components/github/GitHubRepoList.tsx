import { ArrowUpRight, BookMarked } from 'lucide-react'
import { memo } from 'react'
import { GitHubRepoCard } from '@/components/github/GitHubRepoCard'
import { useWindowVariant } from '@/components/windows/windowVariant'
import type { GitHubErrorReason, GitHubRepo } from '@/hooks/useGitHubProfile'

interface GitHubRepoListProps {
  repos: GitHubRepo[]
  isLoading: boolean
  errorReason: GitHubErrorReason
  profileUrl: string
}

export const GitHubRepoList = memo(function GitHubRepoList({
  repos,
  isLoading,
  errorReason,
  profileUrl,
}: GitHubRepoListProps) {
  const isMobile = useWindowVariant() === 'mobile'

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <BookMarked
          aria-hidden="true"
          className="h-4 w-4 text-ink-muted"
          strokeWidth={2}
        />
        <h3>Repositorios recientes</h3>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-2.5 @[480px]:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-icon border border-surface-border bg-surface"
            />
          ))}
        </div>
      ) : errorReason ? (
        <div className="flex flex-col items-start gap-2.5 rounded-icon border border-surface-border bg-surface p-4 text-xs text-ink-muted">
          <p className="leading-relaxed">
            {errorReason === 'rate-limit'
              ? 'La API pública de GitHub alcanzó temporalmente el límite de consultas sin autenticar para esta IP (60/hora).'
              : 'No se pudieron cargar los repositorios en este momento.'}
          </p>
          <a
            href={`${profileUrl}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isMobile ? 'min-h-11 px-4 text-sm' : 'px-3 py-1.5'
            }`}
          >
            <span>Ver repositorios en GitHub</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 @[480px]:grid-cols-2">
          {repos.map((repo) => (
            <GitHubRepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}
    </section>
  )
})

export default GitHubRepoList
