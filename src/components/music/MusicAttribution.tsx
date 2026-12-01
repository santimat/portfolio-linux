import { memo } from 'react'

interface MusicAttributionProps {
  videoId: string
}

export const MusicAttribution = memo(function MusicAttribution({
  videoId,
}: MusicAttributionProps) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`

  return (
    <a
      href={videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="widget-no-drag flex items-center justify-end gap-1.5 text-[10px] text-ink-faint transition-colors hover:text-ink-muted"
    >
      <span>Powered by</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 17"
        className="h-3 w-4 fill-current"
      >
        <path d="M23.5 2.7a3 3 0 0 0-2.1-2.1C19.5 0 12 0 12 0S4.5 0 2.6.6A3 3 0 0 0 .5 2.7 31.4 31.4 0 0 0 0 8.5a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1C4.5 17 12 17 12 17s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1 31.4 31.4 0 0 0 .5-5.8 31.4 31.4 0 0 0-.5-5.8ZM9.6 12.1V4.9l6.3 3.6-6.3 3.6Z" />
      </svg>
      <span className="font-medium">YouTube</span>
    </a>
  )
})

export default MusicAttribution
