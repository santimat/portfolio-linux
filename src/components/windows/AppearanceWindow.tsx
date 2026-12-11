import { Check, Languages, Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WallpaperThumbnail } from '@/components/wallpapers/WallpaperThumbnail'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { type ThemeMode, useTheme } from '@/hooks/useTheme'
import {
  type AppLanguage,
  resolveLanguage,
  SUPPORTED_LANGUAGES,
} from '@/i18n'

const THEME_OPTIONS: {
  id: ThemeMode
  icon: typeof Monitor
}[] = [
  { id: 'system', icon: Monitor },
  { id: 'dark', icon: Moon },
  { id: 'light', icon: Sun },
]

export function AppearanceWindow() {
  const { t, i18n } = useTranslation()
  const isMobile = useWindowVariant() === 'mobile'
  const currentLang = resolveLanguage(i18n.resolvedLanguage ?? i18n.language)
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
        <h2 className="text-base font-medium text-ink">
          {t('appearance.heading')}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {isMobile
            ? t('appearance.subtitleMobile')
            : t('appearance.subtitleDesktop')}
        </p>
      </div>

      <section
        aria-labelledby="language-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
      >
        <div>
          <h3 id="language-heading" className="text-sm font-medium text-ink">
            {t('language.label')}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t('language.description')}
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label={t('language.selectAria')}
          className="grid grid-cols-3 gap-2"
        >
          {SUPPORTED_LANGUAGES.map((lang: AppLanguage) => {
            const isSelected = lang === currentLang

            return (
              <button
                key={lang}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => void i18n.changeLanguage(lang)}
                className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isMobile ? 'min-h-11 py-2.5' : 'py-2'
                } ${
                  isSelected
                    ? 'border-surface-border-hover bg-surface-active text-ink shadow-glass-inset'
                    : 'border-transparent bg-void-50/40 text-ink-muted hover:border-surface-border hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <Languages aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t(`language.${lang}`)}</span>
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
        aria-labelledby="theme-mode-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
      >
        <div>
          <h3 id="theme-mode-heading" className="text-sm font-medium text-ink">
            {t('appearance.themeHeading')}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t('appearance.themeDescription')}
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label={t('appearance.themeAria')}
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
                <span>{t(`appearance.themeOptions.${option.id}`)}</span>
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
            {t('appearance.wallpaperHeading')}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t('appearance.wallpaperDescription')}
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label={t('appearance.wallpaperAria')}
          className="grid grid-cols-2 gap-2.5 @[440px]:grid-cols-3"
        >
          {wallpapers.map((wp) => {
            const isSelected = wp.id === wallpaperId
            const wpName = t(`appearance.wallpapers.${wp.id}`, {
              defaultValue: wp.name,
            })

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
                  {wpName}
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
              {t('appearance.accentHeading')}
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t('appearance.accentDescription')}
            </p>
          </div>
          <span className="rounded-md border border-surface-border bg-void-50/70 px-2 py-0.5 font-mono text-xs text-ink-muted">
            {currentAccent.accent}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={t('appearance.accentAria')}
          className="grid grid-cols-4 gap-2 @[560px]:grid-cols-7"
        >
          {presets.map((preset) => {
            const isSelected = preset.id === accentId
            const presetName = t(`appearance.accents.${preset.id}`, {
              defaultValue: preset.name,
            })

            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={presetName}
                title={presetName}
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
                  {presetName}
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
