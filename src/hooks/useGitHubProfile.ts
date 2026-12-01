import { useEffect, useState } from 'react'

export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  location: string | null
  public_repos: number
  followers: number
  following: number
  html_url: string
}

export interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
}

export type GitHubErrorReason = 'rate-limit' | 'generic' | null

interface CachedGitHubData {
  user: GitHubUser
  repos: GitHubRepo[]
  cachedAt: number
}

const CACHE_TTL_MS = 15 * 60 * 1000
const inflightByUser = new Map<string, Promise<CachedGitHubData>>()

function getCacheKey(username: string) {
  return `github-profile-cache:${username}`
}

function readCache(username: string): CachedGitHubData | null {
  try {
    const raw = window.localStorage.getItem(getCacheKey(username))
    if (!raw) return null
    return JSON.parse(raw) as CachedGitHubData
  } catch {
    return null
  }
}

function writeCache(username: string, data: CachedGitHubData) {
  try {
    window.localStorage.setItem(getCacheKey(username), JSON.stringify(data))
  } catch {
    // Ignore storage errors
  }
}

async function fetchGitHubData(username: string): Promise<CachedGitHubData> {
  const existing = inflightByUser.get(username)
  if (existing) return existing

  const request = (async () => {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(
        `https://api.github.com/users/${username}/repos?sort=updated&per_page=8`,
      ),
    ])

    if (userRes.status === 403 || reposRes.status === 403) {
      throw new Error('RATE_LIMIT')
    }

    if (!userRes.ok || !reposRes.ok) {
      throw new Error('FETCH_ERROR')
    }

    const user = (await userRes.json()) as GitHubUser
    const rawRepos = (await reposRes.json()) as GitHubRepo[]
    const data: CachedGitHubData = {
      user,
      repos: rawRepos.filter((repo) => !repo.fork).slice(0, 6),
      cachedAt: Date.now(),
    }

    writeCache(username, data)
    return data
  })()

  inflightByUser.set(username, request)

  try {
    return await request
  } finally {
    inflightByUser.delete(username)
  }
}

export function useGitHubProfile(username: string) {
  const initialCache = readCache(username)
  const [user, setUser] = useState<GitHubUser | null>(
    initialCache?.user ?? null,
  )
  const [repos, setRepos] = useState<GitHubRepo[]>(initialCache?.repos ?? [])
  const [isLoading, setIsLoading] = useState(!initialCache)
  const [errorReason, setErrorReason] = useState<GitHubErrorReason>(null)

  useEffect(() => {
    const cached = readCache(username)
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      return
    }

    let cancelled = false

    fetchGitHubData(username)
      .then((data) => {
        if (cancelled) return
        setUser(data.user)
        setRepos(data.repos)
        setErrorReason(null)
      })
      .catch((error: unknown) => {
        if (cancelled || cached) return
        const message = error instanceof Error ? error.message : ''
        setErrorReason(message === 'RATE_LIMIT' ? 'rate-limit' : 'generic')
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [username])

  return {
    user,
    repos,
    isLoading,
    errorReason,
    profileUrl: user?.html_url ?? `https://github.com/${username}`,
  }
}
