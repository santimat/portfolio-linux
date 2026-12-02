import { ExternalLink } from 'lucide-react'
import { Tweet } from 'react-tweet'
import twitterBannerImg from '@/assets/img/twitter-banner.webp'
import twitterProfileImg from '@/assets/img/twitter-profile.webp'
import tweetsData from '@/data/tweets.json'
import { useImageViewer } from '@/hooks/useImageViewer'
import { useTheme } from '@/hooks/useTheme'

function extractTweetId(value: string): string | null {
  const trimmed = value.trim()
  if (/^\d+$/.test(trimmed)) return trimmed
  const match = trimmed.match(/status\/(\d+)/)
  return match ? match[1] : null
}

const TWEET_IDS = tweetsData.tweets
  .map(extractTweetId)
  .filter((id): id is string => id !== null)

export function XWindow() {
  const { resolvedTheme } = useTheme()
  const { openImage } = useImageViewer()

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-icon border border-surface-border bg-surface">
        <div className="relative h-32 w-full overflow-hidden border-b border-surface-border">
          <img
            src={twitterBannerImg}
            alt="Banner de X"
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover object-[50%_35%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent"
          />
        </div>

        <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-end sm:gap-3.5">
            <button
              type="button"
              onClick={() =>
                openImage({
                  src: twitterProfileImg,
                  alt: 'Santino Maturo',
                  title: 'twitter-profile.webp',
                })
              }
              aria-label="Ver foto de perfil en grande"
              className="relative z-10 -mt-10 h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-void-50 bg-surface shadow-dock transition-transform duration-150 hover:scale-105"
            >
              <img
                src={twitterProfileImg}
                alt="Santino Maturo"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </button>
            <div className="min-w-0 sm:pt-2.5 sm:pb-0.5">
              <h2 className="text-base font-medium leading-snug text-ink">
                Santino Maturo
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                {tweetsData.handle}
              </p>
            </div>
          </div>

          <a
            href={tweetsData.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
          >
            <span>Abrir en X</span>
            <ExternalLink
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
          </a>
        </div>
      </div>

      <section
        data-theme={resolvedTheme}
        className="x-tweets-wrapper flex flex-col gap-3"
      >
        {TWEET_IDS.map((id) => (
          <Tweet key={id} id={id} />
        ))}
      </section>
    </div>
  )
}

export default XWindow
