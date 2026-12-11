import { GripHorizontal, Loader2, RotateCw, WifiOff } from 'lucide-react'
import { memo, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Rnd } from 'react-rnd'
import { MusicAttribution } from '@/components/music/MusicAttribution'
import { MusicPlaybackControls } from '@/components/music/MusicPlaybackControls'
import { MusicProgressBar } from '@/components/music/MusicProgressBar'
import { MusicTrackInfo } from '@/components/music/MusicTrackInfo'
import { MusicVolumeControl } from '@/components/music/MusicVolumeControl'
import tracksData from '@/data/music.json'
import { type TrackItem, useYouTubePlayer } from '@/hooks/useYouTubePlayer'
import { useMusicStatusStore } from '@/stores/musicStatusStore'
import { getInitialDesktopLayout } from '@/utils/initialLayout'

const TRACKS: TrackItem[] = tracksData

export const MusicWidget = memo(function MusicWidget() {
  const { t } = useTranslation()
  const [initialLayout] = useState(
    () => getInitialDesktopLayout().musicWidget,
  )
  const [position, setPosition] = useState(initialLayout.position)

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

  // Comparte el estado con la barra superior (indicador "sonando")
  const setMusicStatus = useMusicStatusStore((state) => state.setStatus)
  useEffect(() => {
    setMusicStatus({
      isPlaying,
      title: currentTrack.title,
      artist: currentTrack.artist,
      toggle: togglePlay,
    })
  }, [isPlaying, currentTrack.title, currentTrack.artist, togglePlay, setMusicStatus])

  useEffect(() => {
    return () =>
      setMusicStatus({ isPlaying: false, title: '', artist: '', toggle: null })
  }, [setMusicStatus])

  return (
    <Rnd
      bounds="parent"
      enableResizing={false}
      cancel=".widget-no-drag"
      position={position}
      size={{ width: initialLayout.width, height: 'auto' }}
      onDragStop={(_event, data) => {
        setPosition({ x: data.x, y: data.y })
      }}
      style={{ zIndex: 5 }}
    >
      <aside
        aria-label={t('music.playerAria')}
        aria-busy={isLoading}
        className="group/widget relative flex cursor-grab flex-col gap-3 rounded-window border border-surface-border bg-surface bg-glass-panel p-4 text-ink shadow-window-idle shadow-glass-inset backdrop-blur-glass active:cursor-grabbing"
      >
        {/* Indicador de arrastre: el widget se mueve tomándolo de cualquier parte libre */}
        <GripHorizontal
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0.5 h-3.5 w-3.5 -translate-x-1/2 text-ink-faint opacity-50 transition-opacity duration-150 group-hover/widget:opacity-100"
          strokeWidth={2}
        />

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
            className="widget-no-drag flex items-center justify-between gap-3 rounded-lg border border-surface-border bg-void-50/60 px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
              <WifiOff
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={2}
              />
              <span>{t('music.loadError')}</span>
            </div>
            <button
              type="button"
              onClick={retry}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-surface-border-hover bg-surface-active px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent"
            >
              <RotateCw aria-hidden="true" className="h-3 w-3" strokeWidth={2.2} />
              {t('common.retry')}
            </button>
          </div>
        ) : (
          <>
            <MusicProgressBar
              currentTime={currentTime}
              duration={duration}
              isReady={isReady}
              onSeek={seek}
            />

            <div className="widget-no-drag flex cursor-default items-center justify-between gap-2">
              <MusicPlaybackControls
                isReady={isReady}
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                onPrev={prevTrack}
                onTogglePlay={togglePlay}
                onNext={nextTrack}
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
            className="flex items-center gap-1.5 text-[11px] text-ink-faint"
          >
            {isLoading && (
              <>
                <Loader2
                  aria-hidden="true"
                  className="h-3 w-3 animate-spin"
                  strokeWidth={2.2}
                />
                {t('music.loading')}
              </>
            )}
          </span>
          <MusicAttribution videoId={currentTrack.videoId} />
        </div>
      </aside>
    </Rnd>
  )
})

export default MusicWidget
