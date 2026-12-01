import { ExternalLink, MapPin } from 'lucide-react'
import { memo } from 'react'
import githubProfileImg from '@/assets/img/github-profile.webp'
import type { GitHubUser } from '@/hooks/useGitHubProfile'

interface GitHubProfileHeaderProps {
  username: string
  profileUrl: string
  user: GitHubUser | null
}

export const GitHubProfileHeader = memo(function GitHubProfileHeader({
  username,
  profileUrl,
  user,
}: GitHubProfileHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-icon border border-surface-border bg-surface p-4">
        <div className="flex items-center gap-3.5">
          <img
            src={user?.avatar_url ?? githubProfileImg}
            alt={user?.name ?? 'Santino Maturo'}
            decoding="async"
            draggable={false}
            className="h-14 w-14 shrink-0 rounded-full border border-surface-border-hover bg-void-50/70 object-cover"
          />
          <div>
            <h2 className="text-base font-medium text-ink">
              {user?.name ?? 'Santino Maturo'}
            </h2>
            <p className="text-xs text-ink-muted">@{username}</p>
            {user?.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                <MapPin aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
                <span>{user.location}</span>
              </p>
            )}
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
        >
          <span>Abrir en GitHub</span>
          <ExternalLink
            aria-hidden="true"
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </a>
      </div>

      {user?.bio && (
        <p className="rounded-icon border border-surface-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted">
          {user.bio}
        </p>
      )}
    </>
  )
})

export default GitHubProfileHeader
