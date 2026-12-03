import { motion } from 'framer-motion'
import { transition } from '@/utils/motion'
import {
  AtSign,
  BriefcaseBusiness,
  Code2,
  type LucideIcon,
  User,
} from 'lucide-react'
import { memo } from 'react'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import meImg from '@/assets/img/me.webp'
import { useWindowActions } from '@/hooks/useWindows'

interface MobileDockItem {
  id: string
  windowId: string
  label: string
  iconSrc: string
  windowIcon: LucideIcon
  invert?: boolean
  isAvatar?: boolean
}

const MOBILE_DOCK_ITEMS: MobileDockItem[] = [
  {
    id: 'about',
    windowId: 'about',
    label: 'Sobre mí',
    iconSrc: meImg,
    windowIcon: User,
    isAvatar: true,
  },
  {
    id: 'x',
    windowId: 'social-x',
    label: 'X',
    iconSrc: xIcon,
    windowIcon: AtSign,
    invert: true,
  },
  {
    id: 'linkedin',
    windowId: 'social-linkedin',
    label: 'LinkedIn',
    iconSrc: linkedinIcon,
    windowIcon: BriefcaseBusiness,
    invert: true,
  },
  {
    id: 'github',
    windowId: 'social-github',
    label: 'GitHub',
    iconSrc: githubIcon,
    windowIcon: Code2,
  },
]

export const MobileDock = memo(function MobileDock() {
  const { openWindow } = useWindowActions()

  return (
    <nav
      aria-label="Dock"
      className="relative z-20 mx-auto w-full max-w-sm px-4 pb-3"
    >
      <div className="grid grid-cols-4 place-items-center gap-3 rounded-[26px] border border-surface-border bg-surface bg-glass-panel px-4 py-3 shadow-dock shadow-glass-inset backdrop-blur-glass">
        {MOBILE_DOCK_ITEMS.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={transition.fast}
            onClick={() =>
              openWindow({
                id: item.windowId,
                title: item.label,
                icon: item.windowIcon,
              })
            }
            aria-label={item.label}
            className={`flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-[15px] border border-surface-border bg-surface shadow-glass-inset ${
              item.isAvatar ? 'pt-0.5' : 'p-3'
            }`}
          >
            <img
              src={item.iconSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              draggable={false}
              className={
                item.isAvatar
                  ? 'h-full w-full object-cover object-top'
                  : `h-full w-full object-contain ${item.invert ? 'icon-adaptive' : ''}`
              }
            />
          </motion.button>
        ))}
      </div>
    </nav>
  )
})

export default MobileDock
