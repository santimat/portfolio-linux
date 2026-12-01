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

  return {
    accentId,
    currentAccent,
    presets: ACCENT_PRESETS,
    themeMode,
    resolvedTheme,
    wallpaperId,
    wallpapers: WALLPAPER_PRESETS,
    setAccent,
    setThemeMode,
    setWallpaper,
  }
}
