import { motion } from 'framer-motion'
import {
  Award,
  Folder,
  Info,
  type LucideIcon,
  MessageSquare,
  Palette,
} from 'lucide-react'
import { memo } from 'react'
import certificateIcon from '@/assets/icons/certificate.svg'
import feedbackIcon from '@/assets/icons/feedback.svg'
import folderIcon from '@/assets/icons/folder.svg'
import infoIcon from '@/assets/icons/info.svg'
import { useWindowActions } from '@/hooks/useWindows'

interface HomeAppItem {
  id: string
  label: string
  windowId: string
  windowTitle: string
  windowIcon: LucideIcon
  iconSrc?: string
  invert?: boolean
}

const HOME_APPS: HomeAppItem[] = [
  {
    id: 'stack',
    label: 'Stack',
    windowId: 'stack',
    windowTitle: 'Stack',
    windowIcon: Info,
    iconSrc: infoIcon,
    invert: true,
  },
  {
    id: 'projects',
    label: 'Proyectos',
    windowId: 'projects',
    windowTitle: 'Proyectos',
    windowIcon: Folder,
    iconSrc: folderIcon,
    invert: true,
  },
  {
    id: 'certificates',
    label: 'Certificados',
    windowId: 'certificates',
    windowTitle: 'Certificados',
    windowIcon: Award,
    iconSrc: certificateIcon,
    invert: true,
  },
  {
    id: 'feedback',
    label: 'Feedback',
    windowId: 'feedback',
    windowTitle: 'Feedback',
    windowIcon: MessageSquare,
    iconSrc: feedbackIcon,
    invert: true,
  },
  {
    id: 'appearance',
    label: 'Apariencia',
    windowId: 'appearance',
    windowTitle: 'Apariencia',
    windowIcon: Palette,
  },
]

export const MobileHomeGrid = memo(function MobileHomeGrid() {
  const { openWindow } = useWindowActions()

  return (
    <section
      aria-label="Aplicaciones"
      className="grid grid-cols-4 gap-x-4 gap-y-5 px-1"
    >
      {HOME_APPS.map((app) => {
        const FallbackIcon = app.windowIcon
        return (
          <motion.button
            key={app.id}
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            onClick={() =>
              openWindow({
                id: app.windowId,
                title: app.windowTitle,
                icon: app.windowIcon,
              })
            }
            aria-label={`Abrir ${app.label}`}
            className="flex cursor-pointer flex-col items-center gap-1.5"
          >
            <span className="flex h-15 w-15 items-center justify-center rounded-[16px] border border-surface-border bg-surface bg-glass-panel p-3.5 shadow-dock shadow-glass-inset backdrop-blur-glass">
              {app.iconSrc ? (
                <img
                  src={app.iconSrc}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  draggable={false}
                  className={`h-full w-full object-contain ${
                    app.invert ? 'icon-adaptive' : ''
                  }`}
                />
              ) : (
                <FallbackIcon
                  aria-hidden="true"
                  className="h-7 w-7 text-ink"
                  strokeWidth={1.85}
                />
              )}
            </span>
            <span className="w-full truncate text-center text-[11px] font-medium leading-tight text-ink drop-shadow-sm">
              {app.label}
            </span>
          </motion.button>
        )
      })}
    </section>
  )
})

export default MobileHomeGrid
