import { AnimatePresence, motion } from 'framer-motion'
import { Check, Languages, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PanelMenu } from '@/components/layout/PanelMenu'
import { useTheme } from '@/hooks/useTheme'
import {
  type AppLanguage,
  resolveLanguage,
  SUPPORTED_LANGUAGES,
} from '@/i18n'
import { useMusicStatusStore } from '@/stores/musicStatusStore'
import { transition } from '@/utils/motion'

// Ecualizador + tema sonando; clic para pausar o reanudar
export function MusicStatus() {
  const { t } = useTranslation()
  const isPlaying = useMusicStatusStore((state) => state.isPlaying)
  const title = useMusicStatusStore((state) => state.title)
  const toggle = useMusicStatusStore((state) => state.toggle)

  return (
    <AnimatePresence initial={false}>
      {isPlaying && toggle && (
        <motion.button
          type="button"
          onClick={toggle}
          aria-label={t('topPanel.pauseTrack', { title })}
          title={t('topPanel.nowPlaying', { title })}
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 6 }}
          transition={transition.fast}
          className="flex h-6 max-w-48 cursor-pointer items-center gap-2 rounded-md px-2 text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-ink/50"
        >
          <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
            {[0, 1, 2].map((bar) => (
              <span
                key={bar}
                className="panel-eq-bar w-[2px] rounded-full bg-accent"
                style={{ animationDelay: `${bar * 0.18}s` }}
              />
            ))}
          </span>
          <span className="truncate">{title}</span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const currentLang = resolveLanguage(i18n.resolvedLanguage ?? i18n.language)

  return (
    <PanelMenu
      label={t('language.selectAria')}
      triggerClassName="gap-1 px-1.5 text-[11px] font-semibold tracking-wide uppercase"
      items={SUPPORTED_LANGUAGES.map((lang: AppLanguage) => ({
        id: lang,
        label: t(`language.${lang}`),
        icon: lang === currentLang ? Check : Languages,
        hint: lang.toUpperCase(),
        onSelect: () => {
          void i18n.changeLanguage(lang)
        },
      }))}
    >
      <Languages aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
      <span>{currentLang}</span>
    </PanelMenu>
  )
}

export function ThemeToggle() {
  const { t } = useTranslation()
  const { resolvedTheme, setThemeMode } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const Icon = isDark ? Moon : Sun

  return (
    <button
      type="button"
      onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
      aria-label={isDark ? t('topPanel.switchToLight') : t('topPanel.switchToDark')}
      title={isDark ? t('topPanel.darkTheme') : t('topPanel.lightTheme')}
      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-ink/50"
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
    </button>
  )
}
