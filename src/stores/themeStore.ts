import { create } from 'zustand'
import { playSound } from '@/utils/sound'

export type ThemeMode = 'system' | 'dark' | 'light'
export type ResolvedTheme = 'dark' | 'light'
export type WallpaperTone = 'pattern' | 'image'
export type WallpaperId =
  | 'ascii-waves'
  | 'ascii-matrix'
  | 'aurora'
  | 'dot-grid'
  | 'mesh-rings'
  | 'spiderman'

export interface AccentPreset {
  id: string
  name: string
  accent: string
  accentDim: string
  rgb: string
}

export interface WallpaperPreset {
  id: WallpaperId
  name: string
  tone: WallpaperTone
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'crimson',
    name: 'Carmesí',
    accent: '#8E1523',
    accentDim: '#6D101B',
    rgb: '142, 21, 35',
  },
  {
    id: 'amber',
    name: 'Ámbar',
    accent: '#8E4B15',
    accentDim: '#6D3910',
    rgb: '142, 75, 21',
  },
  {
    id: 'emerald',
    name: 'Esmeralda',
    accent: '#157A4E',
    accentDim: '#105E3C',
    rgb: '21, 122, 78',
  },
  {
    id: 'petrol',
    name: 'Petróleo',
    accent: '#156A8E',
    accentDim: '#10516D',
    rgb: '21, 106, 142',
  },
  {
    id: 'cobalt',
    name: 'Cobalto',
    accent: '#1E3A8A',
    accentDim: '#172C6B',
    rgb: '30, 58, 138',
  },
  {
    id: 'amethyst',
    name: 'Amatista',
    accent: '#5B1F8E',
    accentDim: '#46176D',
    rgb: '91, 31, 142',
  },
  {
    id: 'plum',
    name: 'Ciruela',
    accent: '#8E1563',
    accentDim: '#6D104C',
    rgb: '142, 21, 99',
  },
]

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  { id: 'ascii-waves', name: 'ASCII Olas', tone: 'pattern' },
  { id: 'ascii-matrix', name: 'ASCII Matriz', tone: 'pattern' },
  { id: 'aurora', name: 'Aurora', tone: 'pattern' },
  { id: 'dot-grid', name: 'Grilla', tone: 'pattern' },
  { id: 'mesh-rings', name: 'Anillos', tone: 'pattern' },
  { id: 'spiderman', name: 'Spider-Man', tone: 'image' },
]

const ACCENT_STORAGE_KEY = 'desktop-accent-id'
const THEME_STORAGE_KEY = 'desktop-theme-mode'
const WALLPAPER_STORAGE_KEY = 'desktop-wallpaper-id'
const DEFAULT_ACCENT_ID = ACCENT_PRESETS[0].id
const DEFAULT_THEME_MODE: ThemeMode = 'dark'
const DEFAULT_WALLPAPER_ID: WallpaperId = 'ascii-waves'

function findPreset(id: string | null): AccentPreset {
  return ACCENT_PRESETS.find((preset) => preset.id === id) ?? ACCENT_PRESETS[0]
}

function isValidWallpaperId(value: string | null): value is WallpaperId {
  return WALLPAPER_PRESETS.some((preset) => preset.id === value)
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  return mode === 'system' ? getSystemTheme() : mode
}

function applyAccentToRoot(preset: AccentPreset) {
  if (typeof document === 'undefined') return
  const root = document.documentElement.style
  root.setProperty('--color-accent', preset.accent)
  root.setProperty('--color-accent-dim', preset.accentDim)
  root.setProperty('--color-accent-glow', `rgba(${preset.rgb}, 0.35)`)
  root.setProperty(
    '--shadow-accent-glow',
    `0 0 20px 2px rgba(${preset.rgb}, 0.25)`,
  )
}

const THEME_COLOR_BY_MODE: Record<ResolvedTheme, string> = {
  dark: '#08090b',
  light: '#f4f2ee',
}

function applyThemeToRoot(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = resolved
  const themeColorMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  )
  if (themeColorMeta) {
    themeColorMeta.content = THEME_COLOR_BY_MODE[resolved]
  }
}

function getInitialAccentId(): string {
  if (typeof window === 'undefined') return DEFAULT_ACCENT_ID
  try {
    const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY)
    const preset = findPreset(saved)
    applyAccentToRoot(preset)
    return preset.id
  } catch {
    return DEFAULT_ACCENT_ID
  }
}

function getInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return DEFAULT_THEME_MODE
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    const mode: ThemeMode =
      saved === 'system' || saved === 'dark' || saved === 'light'
        ? saved
        : DEFAULT_THEME_MODE
    applyThemeToRoot(resolveTheme(mode))
    return mode
  } catch {
    return DEFAULT_THEME_MODE
  }
}

function getInitialWallpaperId(): WallpaperId {
  if (typeof window === 'undefined') return DEFAULT_WALLPAPER_ID
  try {
    const saved = window.localStorage.getItem(WALLPAPER_STORAGE_KEY)
    return isValidWallpaperId(saved) ? saved : DEFAULT_WALLPAPER_ID
  } catch {
    return DEFAULT_WALLPAPER_ID
  }
}

interface ThemeState {
  accentId: string
  themeMode: ThemeMode
  resolvedTheme: ResolvedTheme
  wallpaperId: WallpaperId
  setAccent: (id: string) => void
  setThemeMode: (mode: ThemeMode) => void
  setWallpaper: (id: WallpaperId) => void
}

const initialThemeMode = getInitialThemeMode()

export const useThemeStore = create<ThemeState>((set, get) => ({
  accentId: getInitialAccentId(),
  themeMode: initialThemeMode,
  resolvedTheme: resolveTheme(initialThemeMode),
  wallpaperId: getInitialWallpaperId(),

  setAccent: (id) => {
    const preset = findPreset(id)
    applyAccentToRoot(preset)
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, preset.id)
    } catch {
      // Ignore storage errors in restricted environments
    }
    set({ accentId: preset.id })
  },

  setThemeMode: (mode) => {
    const prevMode = get().themeMode
    const resolved = resolveTheme(mode)
    applyThemeToRoot(resolved)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      // Ignore storage errors in restricted environments
    }
    if (mode !== prevMode) {
      playSound('toggle', {
        direction: resolved === 'light' ? 'forward' : 'back',
      })
    }
    set({ themeMode: mode, resolvedTheme: resolved })
  },

  setWallpaper: (id) => {
    const validId = isValidWallpaperId(id) ? id : DEFAULT_WALLPAPER_ID
    try {
      window.localStorage.setItem(WALLPAPER_STORAGE_KEY, validId)
    } catch {
      // Ignore storage errors in restricted environments
    }
    set({ wallpaperId: validId })
  },
}))

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
  mediaQuery.addEventListener('change', () => {
    const { themeMode } = useThemeStore.getState()
    if (themeMode !== 'system') return
    const resolved = getSystemTheme()
    applyThemeToRoot(resolved)
    useThemeStore.setState({ resolvedTheme: resolved })
  })
}
