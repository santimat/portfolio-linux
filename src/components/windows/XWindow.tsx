import { Tweet } from 'react-tweet'
import twitterBannerImg from '@/assets/img/twitter-banner.webp'
import twitterProfileImg from '@/assets/img/twitter-profile.webp'
import { SocialProfileHeader } from '@/components/SocialProfileHeader'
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
      <SocialProfileHeader
        name="Santino Maturo"
        subtitle={tweetsData.handle}
        profileUrl={tweetsData.profileUrl}
        networkLabel="X"
        avatarSrc={twitterProfileImg}
        bannerSrc={twitterBannerImg}
        bannerClassName="object-[50%_35%]"
        onAvatarClick={() =>
          openImage({
            src: twitterProfileImg,
            alt: 'Santino Maturo',
            title: 'twitter-profile.webp',
          })
        }
      />

      <section
        data-theme={resolvedTheme}
        className="x-tweets-wrapper flex max-w-full flex-col gap-3 overflow-x-hidden"
      >
        {TWEET_IDS.map((id) => (
          <Tweet key={id} id={id} />
        ))}
      </section>
    </div>
  )
}

export default XWindow
