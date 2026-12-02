import { create } from 'zustand'

// Estado mínimo del reproductor para mostrarlo fuera del widget (barra superior)
interface MusicStatusState {
  isPlaying: boolean
  title: string
  artist: string
  toggle: (() => void) | null
  setStatus: (
    status: Pick<MusicStatusState, 'isPlaying' | 'title' | 'artist' | 'toggle'>,
  ) => void
}

export const useMusicStatusStore = create<MusicStatusState>((set) => ({
  isPlaying: false,
  title: '',
  artist: '',
  toggle: null,
  setStatus: (status) => set(status),
}))
