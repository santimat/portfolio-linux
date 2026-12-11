import { User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DockContextMenu } from '@/components/DockContextMenu'
import { DockButton } from '@/components/layout/DockButton'
import { useWindowActions, useWindowStatus } from '@/hooks/useWindows'
import { ME_AVATAR_FALLBACK, ME_AVATAR_SRCSET } from '@/utils/avatarImage'

interface AboutDockItemProps {
  openMenuId: string | null
  onOpenMenu: (id: string | null) => void
}

export function AboutDockItem({ openMenuId, onOpenMenu }: AboutDockItemProps) {
  const { t } = useTranslation()
  const { isOpen: isAboutOpen, isFocused: isAboutFocused } =
    useWindowStatus('about')
  const { openWindow, minimizeWindow, closeWindow } = useWindowActions()

  const aboutLabel = t('windows.about')
  const isMenuOpen = openMenuId === 'about'

  const openAboutWindow = () => {
    openWindow({
      id: 'about',
      title: aboutLabel,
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
    <DockButton
      dockItemId="about"
      label={aboutLabel}
      isOpen={isAboutOpen}
      isFocused={isAboutFocused}
      isMenuOpen={isMenuOpen}
      onClick={handleClick}
      onToggleMenu={() => onOpenMenu(isMenuOpen ? null : 'about')}
      buttonClassName="pt-0.5"
      contextMenu={
        <DockContextMenu
          isOpen={isMenuOpen}
          label={aboutLabel}
          isWindowOpen={isAboutOpen}
          isWindowFocused={isAboutFocused}
          onOpenOrFocus={openAboutWindow}
          onMinimize={() => minimizeWindow('about')}
          onCloseWindow={() => closeWindow('about')}
          onDismiss={() => onOpenMenu(null)}
        />
      }
    >
      <img
        src={ME_AVATAR_FALLBACK}
        srcSet={ME_AVATAR_SRCSET}
        sizes="44px"
        width={44}
        height={44}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain"
      />
    </DockButton>
  )
}

export default AboutDockItem
