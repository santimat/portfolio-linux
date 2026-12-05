import { motion } from 'framer-motion'
import {
  AtSign,
  BriefcaseBusiness,
  Code2,
  type LucideIcon,
} from 'lucide-react'
import { memo } from 'react'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import { useWindowActions } from '@/hooks/useWindows'
import { transition } from '@/utils/motion'

interface MobileDockItem {
  id: string
  windowId: string
  label: string
  iconSrc: string
  iconClassName: string
  windowIcon: LucideIcon
  invert?: boolean
}

const MOBILE_DOCK_ITEMS: MobileDockItem[] = [
  {
    id: 'x',
    windowId: 'social-x',
    label: 'X',
    iconSrc: xIcon,
    iconClassName: 'h-6 w-6',
    windowIcon: AtSign,
    invert: true,
  },
  {
    id: 'linkedin',
    windowId: 'social-linkedin',
    label: 'LinkedIn',
    iconSrc: linkedinIcon,
    iconClassName: 'h-[30px] w-[30px]',
    windowIcon: BriefcaseBusiness,
    invert: true,
  },
  {
    id: 'github',
    windowId: 'social-github',
    label: 'GitHub',
    iconSrc: githubIcon,
    iconClassName: 'h-[26px] w-[26px]',
    windowIcon: Code2,
  },
]

export const MobileDock = memo(function MobileDock() {
  const { openWindow } = useWindowActions()

  return (
    <nav
      aria-label="Dock"
      className="relative z-20 mx-auto flex w-full max-w-sm justify-center pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
    >
      <div className="inline-grid grid-cols-3 place-items-center gap-4 rounded-[26px] border border-surface-border bg-surface bg-glass-panel px-5 py-3 shadow-dock shadow-glass-inset backdrop-blur-glass">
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
            className="flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-tile border border-surface-border bg-surface shadow-glass-inset"
          >
            <img
              src={item.iconSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              draggable={false}
              className={`object-contain ${item.iconClassName} ${
                item.invert ? 'icon-adaptive' : ''
              }`}
            />
          </motion.button>
        ))}
      </div>
    </nav>
  )
})

export default MobileDock
