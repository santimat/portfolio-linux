import { AtSign, BriefcaseBusiness, Code2, type LucideIcon } from 'lucide-react'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import { DockContextMenu } from '@/components/DockContextMenu'
import { DockButton } from '@/components/layout/DockButton'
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
          <DockButton
            key={item.id}
            dockItemId={item.windowId}
            label={item.label}
            isOpen={isOpen}
            isFocused={isFocused}
            isMenuOpen={isMenuOpen}
            onClick={handleClick}
            onToggleMenu={() => onOpenMenu(isMenuOpen ? null : item.windowId)}
            buttonClassName="p-2.5"
            contextMenu={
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
            }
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
          </DockButton>
        )
      })}
    </>
  )
}

export default SocialLinks
