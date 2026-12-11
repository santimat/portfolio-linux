import { Volume1, Volume2, VolumeX } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

interface MusicVolumeControlProps {
  volume: number
  isMuted: boolean
  isReady: boolean
  onVolumeChange: (volume: number) => void
  onToggleMute: () => void
}

export const MusicVolumeControl = memo(function MusicVolumeControl({
  volume,
  isMuted,
  isReady,
  onVolumeChange,
  onToggleMute,
}: MusicVolumeControlProps) {
  const { t } = useTranslation()
  const effectiveVolume = isMuted ? 0 : volume
  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 50 ? Volume1 : Volume2

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onToggleMute}
        disabled={!isReady}
        aria-label={isMuted ? t('music.unmute') : t('music.mute')}
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <VolumeIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
      </button>

      <div className="relative flex h-3 w-18 items-center">
        <div className="h-1 w-full overflow-hidden rounded-full bg-surface-border">
          <div
            style={{ width: `${effectiveVolume}%` }}
            className="h-full rounded-full bg-ink/80"
          />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={effectiveVolume}
          disabled={!isReady}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          aria-label={t('music.volumeAria')}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )
})

export default MusicVolumeControl
