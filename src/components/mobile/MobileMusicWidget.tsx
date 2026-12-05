import { Loader2, Music2, RotateCw, WifiOff } from 'lucide-react'
import { memo, useCallback, useState } from 'react'
import { MusicAttribution } from '@/components/music/MusicAttribution'
import { MusicPlaybackControls } from '@/components/music/MusicPlaybackControls'
import { MusicProgressBar } from '@/components/music/MusicProgressBar'
import { MusicTrackInfo } from '@/components/music/MusicTrackInfo'
import { MusicVolumeControl } from '@/components/music/MusicVolumeControl'
import tracksData from '@/data/music.json'
import { type TrackItem, useYouTubePlayer } from '@/hooks/useYouTubePlayer'

const TRACKS: TrackItem[] = tracksData

export const MobileMusicWidget = memo(function MobileMusicWidget() {
  const [hasInteracted, setHasInteracted] = useState(false)

  const {
    hostRef,
    currentTrack,
    isReady,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    hasError,
    retry,
  } = useYouTubePlayer(TRACKS)

  const isLoading = !isReady && !hasError
  const isIdleBeforeFirstPlay = isReady && !hasInteracted && !isPlaying

  const handleTogglePlay = useCallback(() => {
    setHasInteracted(true)
    togglePlay()
  }, [togglePlay])

  const handleNext = useCallback(() => {
    setHasInteracted(true)
    nextTrack()
  }, [nextTrack])

  const handlePrev = useCallback(() => {
    setHasInteracted(true)
    prevTrack()
  }, [prevTrack])

  const handleSeek = useCallback(
    (seconds: number) => {
      setHasInteracted(true)
      seek(seconds)
    },
    [seek],
  )

  return (
    <section
      aria-label="Widget de música"
      aria-busy={isLoading}
      className="relative flex flex-col gap-3 rounded-[24px] border border-surface-border bg-surface bg-glass-panel p-4 text-ink shadow-window shadow-glass-inset backdrop-blur-glass"
    >
      <div
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
      />

      <MusicTrackInfo
        title={currentTrack.title}
        artist={currentTrack.artist}
        videoId={currentTrack.videoId}
      />

      {hasError ? (
        <div
          role="alert"
          className="flex flex-col gap-2.5 rounded-xl border border-surface-border bg-void-50/60 p-3"
        >
          <div className="flex items-start gap-2 text-xs leading-snug text-ink-muted">
            <WifiOff
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-state-danger"
              strokeWidth={2}
            />
            <span>
              No se pudo conectar con YouTube. Revisá tu conexión o bloqueador e
              intentá de nuevo.
            </span>
          </div>
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-10 w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3.5 text-xs font-semibold text-ink transition-colors active:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCw aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>Reintentar</span>
          </button>
        </div>
      ) : isLoading ? (
        <div
          aria-hidden="true"
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <div className="h-1.5 w-full animate-pulse rounded-full bg-surface-active" />
            <div className="flex justify-between">
              <span className="h-2.5 w-8 animate-pulse rounded bg-surface-active" />
              <span className="h-2.5 w-8 animate-pulse rounded bg-surface-active" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-8 w-8 animate-pulse rounded-lg bg-surface-active" />
              <span className="h-8 w-8 animate-pulse rounded-full bg-surface-active" />
              <span className="h-8 w-8 animate-pulse rounded-lg bg-surface-active" />
            </div>
            <div className="flex items-center gap-2">
              <span className="h-6 w-6 animate-pulse rounded-md bg-surface-active" />
              <span className="h-1.5 w-16 animate-pulse rounded-full bg-surface-active" />
            </div>
          </div>
        </div>
      ) : (
        <>
          <MusicProgressBar
            currentTime={currentTime}
            duration={duration}
            isReady={isReady}
            onSeek={handleSeek}
          />

          <div className="flex items-center justify-between gap-2">
            <MusicPlaybackControls
              isReady={isReady}
              isPlaying={isPlaying}
              isBuffering={isBuffering}
              onPrev={handlePrev}
              onTogglePlay={handleTogglePlay}
              onNext={handleNext}
            />

            <MusicVolumeControl
              volume={volume}
              isMuted={isMuted}
              isReady={isReady}
              onVolumeChange={setVolume}
              onToggleMute={toggleMute}
            />
          </div>
        </>
      )}

      <div className="flex items-center justify-between gap-2">
        <span
          aria-live="polite"
          className="flex min-w-0 items-center gap-1.5 text-[11px] text-ink-muted"
        >
          {isLoading ? (
            <>
              <Loader2
                aria-hidden="true"
                className="h-3 w-3 shrink-0 animate-spin"
                strokeWidth={2.2}
              />
              <span className="truncate">Cargando reproductor…</span>
            </>
          ) : isIdleBeforeFirstPlay ? (
            <>
              <Music2
                aria-hidden="true"
                className="h-3 w-3 shrink-0 text-accent"
                strokeWidth={2.2}
              />
              <span className="truncate">Listo para reproducir</span>
            </>
          ) : null}
        </span>

        <div className="shrink-0 whitespace-nowrap">
          <MusicAttribution videoId={currentTrack.videoId} />
        </div>
      </div>
    </section>
  )
})

export default MobileMusicWidget
