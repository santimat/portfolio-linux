import {
  BookMarked,
  ExternalLink,
  GitFork,
  MapPin,
  Star,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import githubProfileImg from '@/assets/img/github-profile.webp'

interface GitHubUser {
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

interface GitHubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
}

interface CachedGitHubData {
  user: GitHubUser
  repos: GitHubRepo[]
  cachedAt: number
}

const GITHUB_USERNAME = 'santimat'
const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`
const CACHE_KEY = `github-profile-cache:${GITHUB_USERNAME}`
const CACHE_TTL_MS = 15 * 60 * 1000

let inflightRequest: Promise<CachedGitHubData> | null = null

function readCache(): CachedGitHubData | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as CachedGitHubData
  } catch {
    return null
  }
}

function writeCache(data: CachedGitHubData) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage errors
  }
}

async function fetchGitHubData(): Promise<CachedGitHubData> {
  if (inflightRequest) return inflightRequest

  inflightRequest = (async () => {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=8`,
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

    writeCache(data)
    return data
  })()

  try {
    return await inflightRequest
  } finally {
    inflightRequest = null
  }
}

export function GitHubWindow() {
  const initialCache = readCache()
  const [user, setUser] = useState<GitHubUser | null>(initialCache?.user ?? null)
  const [repos, setRepos] = useState<GitHubRepo[]>(initialCache?.repos ?? [])
  const [isLoading, setIsLoading] = useState(!initialCache)
  const [errorReason, setErrorReason] = useState<'rate-limit' | 'generic' | null>(
    null,
  )

  useEffect(() => {
    const cached = readCache()
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      return
    }

    let cancelled = false

    fetchGitHubData()
      .then((data) => {
        if (cancelled) return
        setUser(data.user)
        setRepos(data.repos)
        setErrorReason(null)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        // If we have stale cached data, keep showing it silently
        if (cached) return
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
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-icon border border-surface-border bg-surface p-4">
        <div className="flex items-center gap-3.5">
          <img
            src={user?.avatar_url ?? githubProfileImg}
            alt={user?.name ?? 'Santino Maturo'}
            draggable={false}
            className="h-14 w-14 shrink-0 rounded-full border border-surface-border-hover bg-void-50/70 object-cover"
          />
          <div>
            <h2 className="text-base font-medium text-ink">
              {user?.name ?? 'Santino Maturo'}
            </h2>
            <p className="text-xs text-ink-muted">@{GITHUB_USERNAME}</p>
            {user?.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                <MapPin aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
                <span>{user.location}</span>
              </p>
            )}
          </div>
        </div>

        <a
          href={user?.html_url ?? GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
        >
          <span>Abrir en GitHub</span>
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
        </a>
      </div>

      {user?.bio && (
        <p className="rounded-icon border border-surface-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted">
          {user.bio}
        </p>
      )}

      {user && (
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
      )}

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
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
              href={`${GITHUB_URL}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 font-medium text-ink transition-colors hover:bg-surface-hover"
            >
              <span>Ver repositorios en GitHub</span>
              <ExternalLink
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2}
              />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-2 rounded-icon border border-surface-border bg-surface p-3.5 transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink">
                      {repo.name}
                    </p>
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
                    <GitFork
                      aria-hidden="true"
                      className="h-3 w-3"
                      strokeWidth={2}
                    />
                    {repo.forks_count}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default GitHubWindow
