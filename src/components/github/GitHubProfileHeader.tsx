import { MapPin } from 'lucide-react'
import { memo } from 'react'
import githubProfileImg from '@/assets/img/github-profile.webp'
import { SocialProfileHeader } from '@/components/SocialProfileHeader'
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
      <SocialProfileHeader
        name={user?.name ?? 'Santino Maturo'}
        subtitle={`@${username}`}
        profileUrl={profileUrl}
        networkLabel="GitHub"
        avatarSrc={user?.avatar_url ?? githubProfileImg}
        meta={
          user?.location ? (
            <p className="flex items-center gap-1 text-xs text-ink-muted">
              <MapPin aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
              <span>{user.location}</span>
            </p>
          ) : null
        }
      />

      {user?.bio && (
        <p className="rounded-icon border border-surface-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted">
          {user.bio}
        </p>
      )}
    </>
  )
})

export default GitHubProfileHeader
