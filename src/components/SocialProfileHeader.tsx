import { ArrowUpRight } from 'lucide-react'
import { memo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowVariant } from '@/components/windows/windowVariant'

interface SocialProfileHeaderProps {
  name: string
  subtitle: string
  profileUrl: string
  networkLabel: string
  avatarSrc: string
  avatarClassName?: string
  bannerSrc?: string
  bannerClassName?: string
  onAvatarClick?: () => void
  meta?: ReactNode
}

// Encabezado común de las ventanas de redes (GitHub, LinkedIn, X)
export const SocialProfileHeader = memo(function SocialProfileHeader({
  name,
  subtitle,
  profileUrl,
  networkLabel,
  avatarSrc,
  avatarClassName,
  bannerSrc,
  bannerClassName,
  onAvatarClick,
  meta,
}: SocialProfileHeaderProps) {
  const { t } = useTranslation()
  const isMobile = useWindowVariant() === 'mobile'

  const avatarImage = (
    <img
      src={avatarSrc}
      alt=""
      decoding="async"
      draggable={false}
      className={`h-full w-full object-cover ${avatarClassName ?? ''}`}
    />
  )

  const avatarFrame =
    'relative z-10 h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-void-50 bg-surface shadow-dock'

  return (
    <div className="overflow-hidden rounded-icon border border-surface-border bg-surface">
      {bannerSrc ? (
        <div className="relative h-28 w-full overflow-hidden border-b border-surface-border">
          <img
            src={bannerSrc}
            alt=""
            decoding="async"
            draggable={false}
            className={`h-full w-full object-cover ${bannerClassName ?? ''}`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/35 to-transparent"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="h-16 w-full border-b border-surface-border bg-[radial-gradient(ellipse_at_20%_0%,color-mix(in_srgb,var(--color-accent)_35%,transparent),transparent_70%)]"
        />
      )}

      <div className="flex flex-col gap-3 px-4 pb-4 @[480px]:flex-row @[480px]:items-end @[480px]:justify-between">
        <div className="flex flex-col items-start gap-2.5 @[480px]:flex-row @[480px]:items-end @[480px]:gap-3.5">
          {onAvatarClick ? (
            <button
              type="button"
              onClick={onAvatarClick}
              aria-label={t('common.viewProfilePhotoLarge')}
              className={`${avatarFrame} -mt-10 cursor-pointer transition-colors duration-150 hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
            >
              {avatarImage}
            </button>
          ) : (
            <div className={`${avatarFrame} -mt-10`}>{avatarImage}</div>
          )}

          <div className="min-w-0 @[480px]:pb-0.5">
            <h2 className="text-lg font-semibold leading-snug tracking-tight text-ink">
              {name}
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-ink-muted">
              {subtitle}
            </p>
            {meta && <div className="mt-1">{meta}</div>}
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            isMobile ? 'min-h-11 px-4 text-sm' : 'px-3 py-1.5 text-xs'
          }`}
        >
          <span>{t('social.viewProfileOn', { network: networkLabel })}</span>
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
        </a>
      </div>
    </div>
  )
})

export default SocialProfileHeader
