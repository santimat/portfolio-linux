import { motion } from 'framer-motion'
import { AtSign, BriefcaseBusiness, Code2, type LucideIcon } from 'lucide-react'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import { DockContextMenu } from '@/components/DockContextMenu'
import { useWindows } from '@/hooks/useWindows'

interface SocialItem {
  id: string
  windowId: string
  label: string
  icon: string
  windowIcon: LucideIcon
  invert?: boolean
}

const SOCIAL_ITEMS: SocialItem[] = [
  {
    id: 'x',
    windowId: 'social-x',
    label: 'X',
    icon: xIcon,
    windowIcon: AtSign,
    invert: true,
  },
  {
    id: 'linkedin',
    windowId: 'social-linkedin',
    label: 'LinkedIn',
    icon: linkedinIcon,
    windowIcon: BriefcaseBusiness,
    invert: true,
  },
  {
    id: 'github',
    windowId: 'social-github',
    label: 'GitHub',
    icon: githubIcon,
    windowIcon: Code2,
  },
]

interface SocialLinksProps {
  openMenuId: string | null
  onOpenMenu: (id: string | null) => void
}

export function SocialLinks({ openMenuId, onOpenMenu }: SocialLinksProps) {
  const { windows, focusedWindowId, openWindow, minimizeWindow, closeWindow } =
    useWindows()

  return (
    <>
      {SOCIAL_ITEMS.map((item) => {
        const openWin = windows.find((win) => win.id === item.windowId)
        const isOpen = Boolean(openWin)
        const isFocused =
          focusedWindowId === item.windowId && !openWin?.isMinimized
        const isMenuOpen = openMenuId === item.windowId

        const openSocialWindow = () => {
          openWindow({
            id: item.windowId,
            title: item.label,
            icon: item.windowIcon,
          })
        }

        const handleClick = () => {
          onOpenMenu(null)
          if (isFocused) {
            minimizeWindow(item.windowId)
            return
          }
          openSocialWindow()
        }

        return (
          <div
            key={item.id}
            data-dock-item={item.windowId}
            className="group relative flex flex-col items-center"
          >
            {!isMenuOpen && (
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-surface-border bg-void-50/90 px-2 py-0.5 text-[11px] font-medium text-ink opacity-0 shadow-window backdrop-blur-glass transition-opacity duration-150 group-hover:opacity-100"
              >
                {item.label}
              </span>
            )}

            <DockContextMenu
              isOpen={isMenuOpen}
              label={item.label}
              isWindowOpen={isOpen}
              isWindowFocused={isFocused}
              onOpenOrFocus={openSocialWindow}
              onMinimize={() => minimizeWindow(item.windowId)}
              onCloseWindow={() => closeWindow(item.windowId)}
              onDismiss={() => onOpenMenu(null)}
            />

            <motion.button
              type="button"
              onClick={handleClick}
              onContextMenu={(event) => {
                event.preventDefault()
                onOpenMenu(isMenuOpen ? null : item.windowId)
              }}
              aria-label={item.label}
              whileHover={{ y: -4, scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-icon border border-surface-border bg-surface p-2.5 transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
            >
              <img
                src={item.icon}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className={`h-full w-full object-contain ${
                  item.invert ? 'icon-adaptive' : ''
                }`}
              />
            </motion.button>
            <span
              aria-hidden="true"
              className={`mt-1 h-1 w-1 rounded-full transition-opacity ${
                isFocused
                  ? 'bg-accent opacity-100 shadow-accent-glow'
                  : isOpen
                    ? 'bg-ink-muted/60 opacity-100'
                    : 'opacity-0'
              }`}
            />
          </div>
        )
      })}
    </>
  )
}

export default SocialLinks
