import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppIndicator } from '@/components/AppIndicator'
import { Clock } from '@/components/Clock'
import { BrandMenu } from '@/components/layout/BrandMenu'
import {
  LanguageToggle,
  MusicStatus,
  ThemeToggle,
} from '@/components/layout/PanelStatus'
import { transition } from '@/utils/motion'
import { Settings } from '@/components/Settings'

// La bienvenida vive en el centro de la barra en lugar de un toast,
// así no tapa ninguna ventana del layout inicial
const WELCOME_DELAY_MS = 900
const WELCOME_DURATION_MS = 7000

function useWelcomeHint() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const showTimer = window.setTimeout(() => setIsVisible(true), WELCOME_DELAY_MS)
    const hideTimer = window.setTimeout(
      () => setIsVisible(false),
      WELCOME_DELAY_MS + WELCOME_DURATION_MS,
    )
    const dismiss = () => setIsVisible(false)
    window.addEventListener('pointerdown', dismiss, { once: true })

    return () => {
      window.clearTimeout(showTimer)
      window.clearTimeout(hideTimer)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [])

  return isVisible
}

export function TopPanel() {
  const { t } = useTranslation()
  const isWelcomeVisible = useWelcomeHint()

  return (
    <header aria-label={t('topPanel.ariaLabel')} className="fixed inset-x-0 top-0 z-50 grid h-8 select-none grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-surface-border bg-surface bg-glass-panel px-2 text-[13px] font-medium text-ink shadow-glass-inset backdrop-blur-glass">
      <div className="flex min-w-0 items-center gap-1 justify-self-start">
        <BrandMenu />
        <span aria-hidden="true" className="h-3.5 w-px bg-surface-border" />
        <AppIndicator className="min-w-0 px-2" />
      </div>

      <div className="relative flex h-full items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isWelcomeVisible ? (
            <motion.p
              key="welcome"
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={transition.base}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-accent-glow" />
              <span className="text-ink">{t('welcome.desktopTitle')}</span>
              <span className="text-ink-muted">
                {t('welcome.desktopHint')}
              </span>
            </motion.p>
          ) : (
            <motion.div
              key="clock"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={transition.base}
            >
              <Clock />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-w-0 items-center gap-1 justify-self-end">
        <MusicStatus />
        <LanguageToggle />
        <ThemeToggle />
        <Settings />
      </div>
    </header>
  )
}

export default TopPanel
