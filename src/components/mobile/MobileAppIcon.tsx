import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { transition } from '@/utils/motion'

export interface MobileAppIconProps {
  label: string
  iconSrc?: string
  fallbackIcon: LucideIcon
  iconClassName?: string
  invert?: boolean
  overImageWallpaper?: boolean
  dataWallpaperTrigger?: boolean
  onClick: () => void
}

export const MobileAppIcon = memo(function MobileAppIcon({
  label,
  iconSrc,
  fallbackIcon: FallbackIcon,
  iconClassName = 'h-7 w-7',
  invert = false,
  overImageWallpaper = false,
  dataWallpaperTrigger = false,
  onClick,
}: MobileAppIconProps) {
  const { t } = useTranslation()
  const labelClass = overImageWallpaper
    ? 'w-full truncate text-center text-xs font-semibold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.92),0_0_8px_rgba(0,0,0,0.55)]'
    : 'w-full truncate text-center text-xs font-semibold leading-tight text-ink [text-shadow:var(--label-shadow-pattern)]'

  return (
    <motion.button
      type="button"
      data-wallpaper-trigger={dataWallpaperTrigger ? 'true' : undefined}
      whileTap={{ scale: 0.9 }}
      transition={transition.fast}
      onClick={onClick}
      aria-label={t('desktop.openApp', { label })}
      className="flex cursor-pointer flex-col items-center gap-2"
    >
      <span className="relative flex h-15 w-15 items-center justify-center overflow-hidden rounded-tile border border-surface-border bg-surface bg-glass-panel shadow-dock shadow-glass-inset backdrop-blur-glass">
        {iconSrc ? (
          <img
            src={iconSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className={`relative object-contain ${iconClassName} ${
              invert ? 'icon-adaptive' : ''
            }`}
          />
        ) : (
          <FallbackIcon
            aria-hidden="true"
            className={`relative text-ink ${iconClassName}`}
            strokeWidth={1.85}
          />
        )}
      </span>
      <span className={labelClass}>{label}</span>
    </motion.button>
  )
})

export default MobileAppIcon
