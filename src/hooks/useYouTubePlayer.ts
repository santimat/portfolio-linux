import { useCallback, useEffect, useRef, useState } from 'react'
import { playSound } from '@/utils/sound'

export interface TrackItem {
  videoId: string
  title: string
  artist: string
}

interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (videoId: string) => void
  cueVideoById: (videoId: string) => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  setVolume: (volume: number) => void
  mute: () => void
  unMute: () => void
  getCurrentTime: () => number
  getDuration: () => number
  destroy: () => void
}

interface YTPlayerEvent {
  data: number
  target: YTPlayerInstance
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      height?: string | number
      width?: string | number
      videoId: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void
        onStateChange?: (event: YTPlayerEvent) => void
        onError?: (event: YTPlayerEvent) => void
      }
    },
  ) => YTPlayerInstance
  PlayerState: {
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
  }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null

const PLAYER_READY_TIMEOUT_MS = 12_000

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'))
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }

  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      if (window.YT) {
        resolve(window.YT)
      }
    }

    if (
      !document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      )
    ) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      // Si el script no carga (bloqueador, sin red), permite reintentar
      script.onerror = () => {
        script.remove()
        ytApiPromise = null
        reject(new Error('No se pudo cargar la API de YouTube'))
      }
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

export function useYouTubePlayer(tracks: TrackItem[]) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const isPlayingRef = useRef(false)
  const volumeRef = useRef(50)
  const isMutedRef = useRef(false)
  const trackIndexRef = useRef(0)

  const [trackIndex, setTrackIndex] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(70)
  const [isMuted, setIsMuted] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)

  const currentTrack = tracks[trackIndex] ?? tracks[0]

  const loadTrackByIndex = useCallback(
    (nextIndex: number, autoPlay: boolean) => {
      const normalized =
        ((nextIndex % tracks.length) + tracks.length) % tracks.length
      trackIndexRef.current = normalized
      setTrackIndex(normalized)
      setCurrentTime(0)
      setDuration(0)

      const player = playerRef.current
      const nextTrack = tracks[normalized]
      if (!player || !nextTrack) return

      if (autoPlay) {
        setIsBuffering(true)
        playSound('loading', { emphasis: 'subtle' })
        player.loadVideoById(nextTrack.videoId)
      } else {
        player.cueVideoById(nextTrack.videoId)
      }
    },
    [tracks],
  )

  useEffect(() => {
    const host = hostRef.current
    if (!host || tracks.length === 0) return

    let disposed = false
    let ready = false

    playSound('loading', { emphasis: 'subtle' })

    // Si en este tiempo el reproductor no quedó listo, se muestra el error
    const readyTimeout = window.setTimeout(() => {
      if (!disposed && !ready) setHasError(true)
    }, PLAYER_READY_TIMEOUT_MS)

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (disposed || !hostRef.current) return

        const container = document.createElement('div')
        hostRef.current.innerHTML = ''
        hostRef.current.appendChild(container)

        playerRef.current = new YT.Player(container, {
          height: 1,
          width: 1,
          videoId: tracks[trackIndexRef.current].videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: ({ target }) => {
              if (disposed) return
              target.setVolume(volumeRef.current)
              if (isMutedRef.current) {
                target.mute()
              }
              setDuration(target.getDuration() || 0)
              ready = true
              setHasError(false)
              setIsReady(true)
            },
            onStateChange: ({ data, target }) => {
              if (disposed) return

              if (data === YT.PlayerState.PLAYING) {
                isPlayingRef.current = true
                setIsPlaying(true)
                setIsBuffering(false)
                setDuration(target.getDuration() || 0)
              } else if (data === YT.PlayerState.PAUSED) {
                isPlayingRef.current = false
                setIsPlaying(false)
                setIsBuffering(false)
              } else if (data === YT.PlayerState.BUFFERING) {
                setIsBuffering(true)
              } else if (data === YT.PlayerState.ENDED) {
                isPlayingRef.current = false
                setIsPlaying(false)
                setIsBuffering(false)
                loadTrackByIndex(trackIndexRef.current + 1, true)
              }
            },
            onError: () => {
              if (disposed) return
              setIsBuffering(false)
              if (isPlayingRef.current && tracks.length > 1) {
                loadTrackByIndex(trackIndexRef.current + 1, true)
              }
            },
          },
        })
      })
      .catch(() => {
        if (!disposed) setHasError(true)
      })

    return () => {
      disposed = true
      window.clearTimeout(readyTimeout)
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [tracks, loadTrackByIndex, loadAttempt])

  const retry = useCallback(() => {
    setHasError(false)
    setIsReady(false)
    setLoadAttempt((attempt) => attempt + 1)
  }, [])

  // Poll progress only while playing
  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      const player = playerRef.current
      if (!player) return
      const time = player.getCurrentTime()
      const total = player.getDuration()
      if (Number.isFinite(time)) setCurrentTime(time)
      if (Number.isFinite(total) && total > 0) setDuration(total)
    }, 500)

    return () => clearInterval(interval)
  }, [isPlaying])

  const togglePlay = useCallback(() => {
    const player = playerRef.current
    if (!player || !isReady) return

    if (isPlayingRef.current) {
      player.pauseVideo()
    } else {
      setIsBuffering(true)
      playSound('loading', { emphasis: 'subtle' })
      player.playVideo()
    }
  }, [isReady])

  const nextTrack = useCallback(() => {
    loadTrackByIndex(trackIndexRef.current + 1, isPlayingRef.current)
  }, [loadTrackByIndex])

  const prevTrack = useCallback(() => {
    if (currentTime > 3 && playerRef.current) {
      playerRef.current.seekTo(0, true)
      setCurrentTime(0)
      return
    }
    loadTrackByIndex(trackIndexRef.current - 1, isPlayingRef.current)
  }, [currentTime, loadTrackByIndex])

  const seek = useCallback((seconds: number) => {
    const player = playerRef.current
    if (!player) return
    player.seekTo(seconds, true)
    setCurrentTime(seconds)
  }, [])

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(nextVolume)))
    volumeRef.current = clamped
    setVolumeState(clamped)

    const player = playerRef.current
    if (!player) return
    player.setVolume(clamped)
    if (clamped === 0) {
      isMutedRef.current = true
      setIsMuted(true)
      player.mute()
    } else if (isMutedRef.current) {
      isMutedRef.current = false
      setIsMuted(false)
      player.unMute()
    }
  }, [])

  const toggleMute = useCallback(() => {
    const player = playerRef.current
    if (!player) return

    if (isMutedRef.current) {
      isMutedRef.current = false
      setIsMuted(false)
      player.unMute()
      if (volumeRef.current === 0) {
        volumeRef.current = 50
        setVolumeState(50)
        player.setVolume(50)
      }
    } else {
      isMutedRef.current = true
      setIsMuted(true)
      player.mute()
    }
  }, [])

  return {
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
  }
}
