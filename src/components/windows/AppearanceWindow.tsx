import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { WallpaperThumbnail } from '@/components/wallpapers/WallpaperThumbnail'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { type ThemeMode, useTheme } from '@/hooks/useTheme'

const THEME_OPTIONS: {
  id: ThemeMode
  label: string
  icon: typeof Monitor
}[] = [
  { id: 'system', label: 'Sistema', icon: Monitor },
  { id: 'dark', label: 'Oscuro', icon: Moon },
  { id: 'light', label: 'Claro', icon: Sun },
]

export function AppearanceWindow() {
  const isMobile = useWindowVariant() === 'mobile'
  const {
    accentId,
    currentAccent,
    presets,
    themeMode,
    wallpaperId,
    wallpapers,
    setAccent,
    setThemeMode,
    setWallpaper,
  } = useTheme()

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-medium text-ink">Apariencia</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {isMobile
            ? 'Personalizá el estilo visual del portfolio.'
            : 'Personalizá el estilo visual del escritorio.'}
        </p>
      </div>

      <section
        aria-labelledby="theme-mode-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
      >
        <div>
          <h3 id="theme-mode-heading" className="text-sm font-medium text-ink">
            Tema
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Elegí entre modo oscuro, claro o seguir la preferencia del sistema.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Seleccionar tema"
          className="grid grid-cols-3 gap-2"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon
            const isSelected = option.id === themeMode

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setThemeMode(option.id)}
                className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isMobile ? 'min-h-11 py-2.5' : 'py-2'
                } ${
                  isSelected
                    ? 'border-surface-border-hover bg-surface-active text-ink shadow-glass-inset'
                    : 'border-transparent bg-void-50/40 text-ink-muted hover:border-surface-border hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{option.label}</span>
                {isSelected && (
                  <Check
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-accent"
                    strokeWidth={2.5}
                  />
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="wallpaper-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
      >
        <div>
          <h3 id="wallpaper-heading" className="text-sm font-medium text-ink">
            Fondo de pantalla
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Elegí entre patrones ASCII, gradientes geométricos o imagen.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Seleccionar fondo de pantalla"
          className="grid grid-cols-2 gap-2.5 @[440px]:grid-cols-3"
        >
          {wallpapers.map((wp) => {
            const isSelected = wp.id === wallpaperId

            return (
              <button
                key={wp.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setWallpaper(wp.id)}
                className={`group relative flex cursor-pointer flex-col gap-1.5 rounded-lg border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? 'border-surface-border-hover bg-surface-active shadow-glass-inset'
                    : 'border-surface-border/70 bg-void-50/40 hover:border-surface-border-hover hover:bg-surface-hover'
                }`}
              >
                <div className="relative w-full">
                  <WallpaperThumbnail id={wp.id} />
                  {isSelected && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white shadow-accent-glow">
                      <Check
                        aria-hidden="true"
                        className="h-2.5 w-2.5"
                        strokeWidth={3}
                      />
                    </span>
                  )}
                </div>
                <span
                  className={`px-0.5 text-xs leading-tight ${
                    isSelected ? 'font-medium text-ink' : 'text-ink-muted'
                  }`}
                >
                  {wp.name}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="accent-color-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3
              id="accent-color-heading"
              className="text-sm font-medium text-ink"
            >
              Color base
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Afecta el degradado del fondo y los acentos del sistema.
            </p>
          </div>
          <span className="rounded-md border border-surface-border bg-void-50/70 px-2 py-0.5 font-mono text-xs text-ink-muted">
            {currentAccent.accent}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Seleccionar color base"
          className="grid grid-cols-4 gap-2 @[560px]:grid-cols-7"
        >
          {presets.map((preset) => {
            const isSelected = preset.id === accentId

            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={preset.name}
                title={preset.name}
                onClick={() => setAccent(preset.id)}
                className={`group flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isSelected
                    ? 'border-surface-border-hover bg-surface-active'
                    : 'border-transparent hover:border-surface-border hover:bg-surface-hover'
                }`}
              >
                <span
                  style={{ backgroundColor: preset.accent }}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-white/70 shadow-accent-glow'
                      : 'border-white/20 group-hover:border-white/50'
                  }`}
                >
                  {isSelected && (
                    <Check
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-white"
                      strokeWidth={2.5}
                    />
                  )}
                </span>
                <span
                  className={`text-xs leading-none transition-colors ${
                    isSelected ? 'font-medium text-ink' : 'text-ink-muted'
                  }`}
                >
                  {preset.name}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default AppearanceWindow
