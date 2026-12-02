import { ExternalLink } from 'lucide-react'
import { memo } from 'react'
import bannerImg from '@/assets/img/linkeding-landscape.webp'
import profileImg from '@/assets/img/real-me.webp'
import { useImageViewer } from '@/hooks/useImageViewer'

interface LinkedInHeaderProps {
  profileUrl: string
}

export const LinkedInHeader = memo(function LinkedInHeader({
  profileUrl,
}: LinkedInHeaderProps) {
  const { openImage } = useImageViewer()

  return (
    <div className="overflow-hidden rounded-icon border border-surface-border bg-surface">
      <div className="relative h-28 w-full overflow-hidden border-b border-surface-border">
        <img
          src={bannerImg}
          alt="Banner de LinkedIn"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent"
        />
      </div>

      <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-end sm:gap-3.5">
          <button
            type="button"
            onClick={() =>
              openImage({
                src: profileImg,
                alt: 'Santino Maturo',
                title: 'real-me.webp',
              })
            }
            aria-label="Ver foto de perfil en grande"
            className="relative z-10 -mt-10 h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-void-50 bg-surface shadow-dock transition-transform duration-150 hover:scale-105"
          >
            <img
              src={profileImg}
              alt="Santino Maturo"
              decoding="async"
              draggable={false}
              className="h-full w-full scale-125 object-cover object-[50%_26%]"
            />
          </button>
          <div className="min-w-0 sm:pt-2.5 sm:pb-0.5">
            <h2 className="text-base font-medium leading-snug text-ink">
              Santino Maturo
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-ink-muted">
              Estudiante de Sistemas · Desarrollador de Software
            </p>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
        >
          <span>Abrir en LinkedIn</span>
          <ExternalLink
            aria-hidden="true"
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </a>
      </div>
    </div>
  )
})

export default LinkedInHeader
