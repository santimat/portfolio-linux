import { create } from 'zustand'

export type ThemeMode = 'system' | 'dark' | 'light'
export type ResolvedTheme = 'dark' | 'light'

export interface AccentPreset {
  id: string
  name: string
  accent: string
  accentDim: string
  rgb: string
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

const ACCENT_STORAGE_KEY = 'desktop-accent-id'
const THEME_STORAGE_KEY = 'desktop-theme-mode'
const DEFAULT_ACCENT_ID = ACCENT_PRESETS[0].id
const DEFAULT_THEME_MODE: ThemeMode = 'dark'

function findPreset(id: string | null): AccentPreset {
  return ACCENT_PRESETS.find((preset) => preset.id === id) ?? ACCENT_PRESETS[0]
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

function applyThemeToRoot(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = resolved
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

interface ThemeState {
  accentId: string
  themeMode: ThemeMode
  resolvedTheme: ResolvedTheme
  setAccent: (id: string) => void
  setThemeMode: (mode: ThemeMode) => void
}

const initialThemeMode = getInitialThemeMode()

export const useThemeStore = create<ThemeState>((set) => ({
  accentId: getInitialAccentId(),
  themeMode: initialThemeMode,
  resolvedTheme: resolveTheme(initialThemeMode),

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
    const resolved = resolveTheme(mode)
    applyThemeToRoot(resolved)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      // Ignore storage errors in restricted environments
    }
    set({ themeMode: mode, resolvedTheme: resolved })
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
