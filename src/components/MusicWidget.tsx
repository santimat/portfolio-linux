import { memo, useEffect, useState } from 'react'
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
  } = useYouTubePlayer(TRACKS)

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
      style={{ zIndex: 5, cursor: 'var(--cursor-default)' }}
    >
      <aside
        aria-label="Reproductor de música"
        className="relative flex flex-col gap-3 rounded-window border border-surface-border bg-surface bg-glass-panel p-3.5 text-ink shadow-window shadow-glass-inset backdrop-blur-glass"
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

        <MusicProgressBar
          currentTime={currentTime}
          duration={duration}
          isReady={isReady}
          onSeek={seek}
        />

        <div className="widget-no-drag flex items-center justify-between gap-2">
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

        <MusicAttribution videoId={currentTrack.videoId} />
      </aside>
    </Rnd>
  )
})

export default MusicWidget
