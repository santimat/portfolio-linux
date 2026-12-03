import { motion } from 'framer-motion'
import { ChevronRight, User } from 'lucide-react'
import { memo } from 'react'
import meImg from '@/assets/img/me.webp'
import { useWindowActions } from '@/hooks/useWindows'
import { transition } from '@/utils/motion'

export const MobileHeroWidget = memo(function MobileHeroWidget() {
  const { openWindow } = useWindowActions()

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={transition.fast}
      onClick={() =>
        openWindow({
          id: 'about',
          title: 'Sobre mí',
          icon: User,
        })
      }
      aria-label="Abrir perfil de Santino Maturo"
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
          src={meImg}
          alt="Santino Maturo"
          decoding="async"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>

      {/* Identidad minimalista */}
      <div className="relative min-w-0 flex-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-void-50/55 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-state-success" />
          <span>Software Dev</span>
        </div>

        <h1 className="mt-1.5 truncate text-lg font-semibold tracking-tight text-ink">
          Santino Maturo
        </h1>

        <p className="text-xs text-ink-muted">@santimat</p>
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
