import { motion } from 'framer-motion'
import { User } from 'lucide-react'
import meImg from '@/assets/img/me.webp'
import { DockContextMenu } from '@/components/DockContextMenu'
import { useWindowActions, useWindowStatus } from '@/hooks/useWindows'

interface AboutDockItemProps {
  openMenuId: string | null
  onOpenMenu: (id: string | null) => void
}

export function AboutDockItem({ openMenuId, onOpenMenu }: AboutDockItemProps) {
  const { isOpen: isAboutOpen, isFocused: isAboutFocused } =
    useWindowStatus('about')
  const { openWindow, minimizeWindow, closeWindow } = useWindowActions()

  const isMenuOpen = openMenuId === 'about'

  const openAboutWindow = () => {
    openWindow({
      id: 'about',
      title: 'Sobre mí',
      icon: User,
    })
  }

  const handleClick = () => {
    onOpenMenu(null)
    if (isAboutFocused) {
      minimizeWindow('about')
      return
    }
    openAboutWindow()
  }

  return (
    <div
      data-dock-item="about"
      className="group relative flex flex-col items-center"
    >
      {!isMenuOpen && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-surface-border bg-void-50/90 px-2 py-0.5 text-[11px] font-medium text-ink opacity-0 shadow-window backdrop-blur-glass transition-opacity duration-150 group-hover:opacity-100"
        >
          Sobre mí
        </span>
      )}

      <DockContextMenu
        isOpen={isMenuOpen}
        label="Sobre mí"
        isWindowOpen={isAboutOpen}
        isWindowFocused={isAboutFocused}
        onOpenOrFocus={openAboutWindow}
        onMinimize={() => minimizeWindow('about')}
        onCloseWindow={() => closeWindow('about')}
        onDismiss={() => onOpenMenu(null)}
      />

      <motion.button
        type="button"
        onClick={handleClick}
        onContextMenu={(event) => {
          event.preventDefault()
          onOpenMenu(isMenuOpen ? null : 'about')
        }}
        aria-label="Sobre mí"
        whileHover={{ y: -4, scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-icon border border-surface-border bg-surface pt-0.5 transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
      >
        <img
          src={meImg}
          alt="Sobre mí"
          decoding="async"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </motion.button>
      <span
        aria-hidden="true"
        className={`mt-1 h-1 w-1 rounded-full transition-opacity ${
          isAboutFocused
            ? 'bg-accent opacity-100 shadow-accent-glow'
            : isAboutOpen
              ? 'bg-ink-muted/60 opacity-100'
              : 'opacity-0'
        }`}
      />
    </div>
  )
}

export default AboutDockItem
