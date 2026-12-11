import { Languages, Moon, Sun } from 'lucide-react'
import { memo, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@/hooks/useTheme'
import {
  getDateLocale,
  resolveLanguage,
  SUPPORTED_LANGUAGES,
} from '@/i18n'

interface MobileStatusBarProps {
  overImageWallpaper?: boolean
  activeLabel?: string
}

export const MobileStatusBar = memo(function MobileStatusBar({
  overImageWallpaper = false,
  activeLabel = 'Santino Maturo',
}: MobileStatusBarProps) {
  const { t, i18n } = useTranslation()
  const [now, setNow] = useState(() => new Date())
  const { resolvedTheme, setThemeMode } = useTheme()

  const currentLang = resolveLanguage(i18n.resolvedLanguage ?? i18n.language)
  const nextLang =
    SUPPORTED_LANGUAGES[
      (SUPPORTED_LANGUAGES.indexOf(currentLang) + 1) %
        SUPPORTED_LANGUAGES.length
    ]
  const langLabel = t('language.switchTo', {
    language: t(`language.${nextLang}`),
  })

  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(getDateLocale(currentLang), {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    [currentLang],
  )

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(interval)
  }, [])

  const isDark = resolvedTheme === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'

  const toneClass = overImageWallpaper
    ? 'text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]'
    : 'text-ink [text-shadow:var(--label-shadow-pattern)]'

  return (
    <header
      className={`relative z-40 shrink-0 select-none pt-[env(safe-area-inset-top,0px)] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] text-xs font-semibold transition-colors ${toneClass}`}
    >
      <div className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center gap-2">
        <time
          dateTime={now.toISOString()}
          className="justify-self-start whitespace-nowrap tabular-nums tracking-tight"
        >
          {timeFormatter.format(now)}
        </time>

        <span className="justify-self-center whitespace-nowrap tracking-tight opacity-90">
          {activeLabel}
        </span>

        <div className="-mr-2.5 flex items-center justify-self-end">
          <button
            type="button"
            onClick={() => void i18n.changeLanguage(nextLang)}
            aria-label={langLabel}
            title={langLabel}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 text-[11px] font-semibold uppercase tracking-wide transition-colors active:bg-surface-hover"
          >
            <Languages aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{currentLang}</span>
          </button>

          <button
            type="button"
            onClick={() => setThemeMode(nextTheme)}
            aria-label={
              isDark ? t('topPanel.switchToLight') : t('topPanel.switchToDark')
            }
            title={isDark ? t('topPanel.lightTheme') : t('topPanel.darkTheme')}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full transition-colors active:bg-surface-hover"
          >
            {isDark ? (
              <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            ) : (
              <Moon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </header>
  )
})

export default MobileStatusBar
