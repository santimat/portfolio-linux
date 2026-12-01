import { memo } from 'react'
import { MusicAttribution } from '@/components/music/MusicAttribution'
import { MusicPlaybackControls } from '@/components/music/MusicPlaybackControls'
import { MusicProgressBar } from '@/components/music/MusicProgressBar'
import { MusicTrackInfo } from '@/components/music/MusicTrackInfo'
import { MusicVolumeControl } from '@/components/music/MusicVolumeControl'
import tracksData from '@/data/music.json'
import { type TrackItem, useYouTubePlayer } from '@/hooks/useYouTubePlayer'

const TRACKS: TrackItem[] = tracksData

export const MobileMusicWidget = memo(function MobileMusicWidget() {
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

  return (
    <section
      aria-label="Widget de música"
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

      <MusicProgressBar
        currentTime={currentTime}
        duration={duration}
        isReady={isReady}
        onSeek={seek}
      />

      <div className="flex items-center justify-between gap-2">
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
    </section>
  )
})

export default MobileMusicWidget
