import { memo } from 'react'
import { useTranslation } from 'react-i18next'

interface MusicTrackInfoProps {
  title: string
  artist: string
  videoId: string
}

export const MusicTrackInfo = memo(function MusicTrackInfo({
  title,
  artist,
  videoId,
}: MusicTrackInfoProps) {
  const { t } = useTranslation()
  const coverUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`

  return (
    <div className="flex items-center gap-3">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-void-50/70">
        <img
          src={coverUrl}
          alt={t('music.coverAlt', { title })}
          decoding="async"
          draggable={false}
          className="h-full w-full scale-135 object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-tight text-ink">
          {title}
        </p>
        <p className="mt-0.5 truncate text-xs text-ink-muted">{artist}</p>
      </div>
    </div>
  )
})

export default MusicTrackInfo
