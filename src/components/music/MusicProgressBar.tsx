import { memo } from 'react'
import { useTranslation } from 'react-i18next'

interface MusicProgressBarProps {
  currentTime: number
  duration: number
  isReady: boolean
  onSeek: (seconds: number) => void
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export const MusicProgressBar = memo(function MusicProgressBar({
  currentTime,
  duration,
  isReady,
  onSeek,
}: MusicProgressBarProps) {
  const { t } = useTranslation()
  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="widget-no-drag flex flex-col gap-1">
      <div className="relative flex h-3 items-center">
        <div className="h-1 w-full overflow-hidden rounded-full bg-surface-border">
          <div
            style={{ width: `${progressPercent}%` }}
            className="h-full rounded-full bg-accent transition-[width] duration-200"
          />
        </div>
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={1}
          value={Math.min(currentTime, duration || 100)}
          disabled={!isReady || duration <= 0}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label={t('music.progressAria')}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>
      <div className="flex justify-between font-mono text-[11px] tabular-nums text-ink-muted">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  )
})

export default MusicProgressBar
