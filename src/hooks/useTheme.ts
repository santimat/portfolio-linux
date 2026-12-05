import { useShallow } from 'zustand/react/shallow'
import {
  ACCENT_PRESETS,
  useThemeStore,
  WALLPAPER_PRESETS,
} from '@/stores/themeStore'

export type {
  AccentPreset,
  ResolvedTheme,
  ThemeMode,
  WallpaperId,
  WallpaperPreset,
  WallpaperTone,
} from '@/stores/themeStore'

export function useTheme() {
  const {
    accentId,
    themeMode,
    resolvedTheme,
    wallpaperId,
    setAccent,
    setThemeMode,
    setWallpaper,
  } = useThemeStore(
    useShallow((state) => ({
      accentId: state.accentId,
      themeMode: state.themeMode,
      resolvedTheme: state.resolvedTheme,
      wallpaperId: state.wallpaperId,
      setAccent: state.setAccent,
      setThemeMode: state.setThemeMode,
      setWallpaper: state.setWallpaper,
    })),
  )

  const currentAccent =
    ACCENT_PRESETS.find((preset) => preset.id === accentId) ?? ACCENT_PRESETS[0]
  const currentWallpaper =
    WALLPAPER_PRESETS.find((preset) => preset.id === wallpaperId) ??
    WALLPAPER_PRESETS[0]

  return {
    accentId,
    currentAccent,
    currentWallpaper,
    presets: ACCENT_PRESETS,
    themeMode,
    resolvedTheme,
    wallpaperId,
    wallpaperTone: currentWallpaper.tone,
    wallpapers: WALLPAPER_PRESETS,
    setAccent,
    setThemeMode,
    setWallpaper,
  }
}
