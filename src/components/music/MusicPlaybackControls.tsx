import { Loader2, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

interface MusicPlaybackControlsProps {
  isReady: boolean
  isPlaying: boolean
  isBuffering: boolean
  onPrev: () => void
  onTogglePlay: () => void
  onNext: () => void
}

export const MusicPlaybackControls = memo(function MusicPlaybackControls({
  isReady,
  isPlaying,
  isBuffering,
  onPrev,
  onTogglePlay,
  onNext,
}: MusicPlaybackControlsProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onPrev}
        disabled={!isReady}
        aria-label={t('music.previousTrack')}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <SkipBack aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        disabled={!isReady}
        aria-label={isPlaying ? t('music.pause') : t('music.play')}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-surface-border-hover bg-surface-active text-ink transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isBuffering ? (
          <Loader2
            aria-hidden="true"
            className="h-4 w-4 animate-spin"
            strokeWidth={2}
          />
        ) : isPlaying ? (
          <Pause aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        ) : (
          <Play
            aria-hidden="true"
            className="ml-0.5 h-4 w-4"
            strokeWidth={2}
          />
        )}
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={!isReady}
        aria-label={t('music.nextTrack')}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <SkipForward aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  )
})

export default MusicPlaybackControls
