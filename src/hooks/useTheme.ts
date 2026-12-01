import { useShallow } from 'zustand/react/shallow'
import { ACCENT_PRESETS, useThemeStore } from '@/stores/themeStore'

export type { AccentPreset, ResolvedTheme, ThemeMode } from '@/stores/themeStore'

export function useTheme() {
  const { accentId, themeMode, resolvedTheme, setAccent, setThemeMode } =
    useThemeStore(
      useShallow((state) => ({
        accentId: state.accentId,
        themeMode: state.themeMode,
        resolvedTheme: state.resolvedTheme,
        setAccent: state.setAccent,
        setThemeMode: state.setThemeMode,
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
    setAccent,
    setThemeMode,
  }
}
