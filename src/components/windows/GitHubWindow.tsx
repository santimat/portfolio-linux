import { GitHubProfileHeader } from '@/components/github/GitHubProfileHeader'
import { GitHubRepoList } from '@/components/github/GitHubRepoList'
import { GitHubStats } from '@/components/github/GitHubStats'
import { useGitHubProfile } from '@/hooks/useGitHubProfile'

const GITHUB_USERNAME = 'santimat'

export function GitHubWindow() {
  const { user, repos, isLoading, errorReason, profileUrl } =
    useGitHubProfile(GITHUB_USERNAME)

  return (
    <div className="flex flex-col gap-4">
      <GitHubProfileHeader
        username={GITHUB_USERNAME}
        profileUrl={profileUrl}
        user={user}
      />

      <GitHubStats user={user} isLoading={isLoading} />

      <GitHubRepoList
        repos={repos}
        isLoading={isLoading}
        errorReason={errorReason}
        profileUrl={profileUrl}
      />
    </div>
  )
}

export default GitHubWindow
