import { ACCENT_PRESETS, useThemeStore } from '@/stores/themeStore'

export function useTheme() {
  const accentId = useThemeStore((state) => state.accentId)
  const themeMode = useThemeStore((state) => state.themeMode)
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme)
  const setAccent = useThemeStore((state) => state.setAccent)
  const setThemeMode = useThemeStore((state) => state.setThemeMode)

  const currentAccent =
    ACCENT_PRESETS.find((preset) => preset.id === accentId) ?? ACCENT_PRESETS[0]

  return {
    accentId,
    currentAccent,
    presets: ACCENT_PRESETS,
    themeMode,
    resolvedTheme,
    setAccent,
    setThemeMode,
  }
}
