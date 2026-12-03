import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { transition } from '@/utils/motion'

export interface MobileAppIconProps {
  label: string
  iconSrc?: string
  fallbackIcon: LucideIcon
  invert?: boolean
  featured?: boolean
  accentGlow?: boolean
  overDarkWallpaper?: boolean
  onClick: () => void
}

export const MobileAppIcon = memo(function MobileAppIcon({
  label,
  iconSrc,
  fallbackIcon: FallbackIcon,
  invert = false,
  featured = false,
  accentGlow = false,
  overDarkWallpaper = false,
  onClick,
}: MobileAppIconProps) {
  const tileSize = featured
    ? 'h-[72px] w-[72px] rounded-[20px] p-4'
    : 'h-15 w-15 rounded-[16px] p-3.5'

  const labelClass = overDarkWallpaper
    ? 'w-full truncate text-center text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]'
    : 'w-full truncate text-center text-[11px] font-medium leading-tight text-ink drop-shadow-sm'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      transition={transition.fast}
      onClick={onClick}
      aria-label={`Abrir ${label}`}
      className="flex cursor-pointer flex-col items-center gap-2"
    >
      <span
        className={`relative flex items-center justify-center overflow-hidden border bg-surface bg-glass-panel shadow-dock shadow-glass-inset backdrop-blur-glass ${tileSize} ${
          accentGlow
            ? 'border-accent/50 shadow-accent-glow'
            : 'border-surface-border'
        }`}
      >
        {accentGlow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, var(--color-accent), transparent 72%)',
            }}
          />
        )}

        {iconSrc ? (
          <img
            src={iconSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className={`relative h-full w-full object-contain ${
              invert ? 'icon-adaptive' : ''
            }`}
          />
        ) : (
          <FallbackIcon
            aria-hidden="true"
            className={`relative text-ink ${featured ? 'h-8 w-8' : 'h-7 w-7'}`}
            strokeWidth={1.85}
          />
        )}
      </span>
      <span className={labelClass}>{label}</span>
    </motion.button>
  )
})

export default MobileAppIcon
