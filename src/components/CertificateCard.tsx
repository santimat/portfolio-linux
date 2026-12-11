import { Maximize2 } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowVariant } from '@/components/windows/windowVariant'

export interface CertificateItem {
  id: string
  name: string
  image: string
}

interface CertificateCardProps {
  certificate: CertificateItem
  onOpen: (certificate: CertificateItem) => void
}

export const CertificateCard = memo(function CertificateCard({
  certificate,
  onOpen,
}: CertificateCardProps) {
  const { t } = useTranslation()
  const isMobile = useWindowVariant() === 'mobile'
  const translatedName = t(`certificates.items.${certificate.id}`, {
    defaultValue: certificate.name,
  })

  return (
    <button
      type="button"
      onClick={() => onOpen(certificate)}
      aria-label={t('certificates.viewAria', { name: translatedName })}
      className={`group relative flex cursor-pointer flex-col overflow-hidden border border-surface-border bg-surface text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        isMobile ? 'rounded-2xl' : 'rounded-icon'
      }`}
    >
      <div className="relative aspect-4/3 w-full overflow-hidden border-b border-surface-border bg-void-50/50">
        <img
          src={certificate.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover transition-[filter] duration-200 group-hover:brightness-110"
        />
        <span
          aria-hidden="true"
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-opacity duration-150 ${
            isMobile
              ? 'opacity-90'
              : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
          }`}
        >
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      </div>
      <div className={isMobile ? 'p-3.5' : 'p-3'}>
        <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
          {translatedName}
        </p>
      </div>
    </button>
  )
})

export default CertificateCard
