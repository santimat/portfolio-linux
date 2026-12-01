import {
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { memo, useState } from 'react'
import { Rnd } from 'react-rnd'
import tracksData from '@/data/music.json'
import { type TrackItem, useYouTubePlayer } from '@/hooks/useYouTubePlayer'
import { getInitialDesktopLayout } from '@/utils/initialLayout'

const TRACKS: TrackItem[] = tracksData
const WIDGET_WIDTH = 310

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export const MusicWidget = memo(function MusicWidget() {
  const [position, setPosition] = useState(
    () => getInitialDesktopLayout().musicWidget.position,
  )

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
  } = useYouTubePlayer(TRACKS)

  const coverUrl = `https://i.ytimg.com/vi/${currentTrack.videoId}/hqdefault.jpg`
  const videoUrl = `https://www.youtube.com/watch?v=${currentTrack.videoId}`
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const effectiveVolume = isMuted ? 0 : volume

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 50 ? Volume1 : Volume2

  return (
    <Rnd
      bounds="parent"
      enableResizing={false}
      cancel=".widget-no-drag"
      position={position}
      size={{ width: WIDGET_WIDTH, height: 'auto' }}
      onDragStop={(_event, data) => {
        setPosition({ x: data.x, y: data.y })
      }}
      style={{ zIndex: 5, cursor: 'var(--cursor-default)' }}
    >
      <aside
        aria-label="Reproductor de música"
        className="relative flex flex-col gap-3 rounded-window border border-surface-border bg-surface bg-glass-panel p-3.5 text-ink shadow-window shadow-glass-inset backdrop-blur-glass"
      >
        {/* Contenedor oculto del player de YouTube */}
        <div
          ref={hostRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
        />

        {/* Portada + info del tema */}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-void-50/70">
            <img
              src={coverUrl}
              alt={`Portada de ${currentTrack.title}`}
              decoding="async"
              draggable={false}
              className="h-full w-full scale-135 object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium leading-tight text-ink">
              {currentTrack.title}
            </p>
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              {currentTrack.artist}
            </p>
          </div>
        </div>

        {/* Barra de progreso */}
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
              onChange={(event) => seek(Number(event.target.value))}
              aria-label="Progreso de reproducción"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
          <div className="flex justify-between font-mono text-[11px] tabular-nums text-ink-muted">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controles + volumen */}
        <div className="widget-no-drag flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevTrack}
              disabled={!isReady}
              aria-label="Tema anterior"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipBack aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              disabled={!isReady}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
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
              onClick={nextTrack}
              disabled={!isReady}
              aria-label="Siguiente tema"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipForward
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={2}
              />
            </button>
          </div>

          {/* Volumen */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              disabled={!isReady}
              aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <VolumeIcon
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2}
              />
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
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label="Volumen"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Powered by YouTube */}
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
      </aside>
    </Rnd>
  )
})

export default MusicWidget
