import { memo } from 'react'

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
  return (
    <button
      type="button"
      onClick={() => onOpen(certificate)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-icon border border-surface-border bg-surface text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
    >
      <div className="aspect-4/3 w-full overflow-hidden border-b border-surface-border bg-void-50/50">
        <img
          src={certificate.image}
          alt={certificate.name}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <div className="p-3">
        <p className="line-clamp-2 text-xs font-medium leading-snug text-ink">
          {certificate.name}
        </p>
      </div>
    </button>
  )
})

export default CertificateCard
