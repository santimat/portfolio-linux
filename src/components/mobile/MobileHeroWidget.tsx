import { motion } from 'framer-motion'
import { ChevronRight, User } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowActions } from '@/hooks/useWindows'
import { ME_AVATAR_FALLBACK, ME_AVATAR_SRCSET } from '@/utils/avatarImage'
import { transition } from '@/utils/motion'

export const MobileHeroWidget = memo(function MobileHeroWidget() {
  const { t } = useTranslation()
  const { openWindow } = useWindowActions()

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={transition.fast}
      onClick={() =>
        openWindow({
          id: 'about',
          title: t('windows.about'),
          icon: User,
        })
      }
      aria-label={t('mobile.openProfileAria')}
      className="group relative flex w-full cursor-pointer items-center gap-4 overflow-hidden rounded-[26px] border border-surface-border bg-surface bg-glass-panel p-4 text-left shadow-window shadow-glass-inset backdrop-blur-glass"
    >
      {/* Brillo sutil del color de acento */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-35 blur-2xl"
        style={{
          background:
            'radial-gradient(circle, var(--color-accent) 0%, transparent 70%)',
        }}
      />

      {/* Avatar */}
      <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-[20px] border border-surface-border-hover bg-void-50/60 pt-1 shadow-dock">
        <img
          src={ME_AVATAR_FALLBACK}
          srcSet={ME_AVATAR_SRCSET}
          sizes="72px"
          width={72}
          height={72}
          alt="Santino Maturo"
          decoding="async"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>

      {/* Identidad y propuesta de valor */}
      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h1 className="text-lg font-semibold leading-tight tracking-tight text-ink">
            Santino Maturo
          </h1>
          <span className="text-xs text-ink-faint">@sant1mat</span>
        </div>

        <p className="mt-1 text-[13px] font-medium leading-snug text-ink-muted">
          {t('mobile.heroSubtitle')}
        </p>

        <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-ink">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-state-success"
          />
          <span>{t('windows.about')}</span>
        </div>
      </div>

      <ChevronRight
        aria-hidden="true"
        className="relative h-4 w-4 shrink-0 text-ink-faint transition-transform group-active:translate-x-0.5"
        strokeWidth={2.2}
      />
    </motion.button>
  )
})

export default MobileHeroWidget
