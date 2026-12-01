import { FolderOpen } from 'lucide-react'
import desarrolloWebImg from '@/assets/img/desarrollo-web-completo.webp'
import javascriptModernoImg from '@/assets/img/javascript-moderno.webp'
import wordpressPluginsImg from '@/assets/img/wordpress-plugins.webp'
import {
  CertificateCard,
  type CertificateItem,
} from '@/components/CertificateCard'
import { useImageViewer } from '@/hooks/useImageViewer'

const CERTIFICATES: CertificateItem[] = [
  {
    id: 'javascript-moderno',
    name: 'JavaScript Moderno',
    image: javascriptModernoImg,
  },
  {
    id: 'desarrollo-web-completo',
    name: 'Desarrollo web completo',
    image: desarrolloWebImg,
  },
  {
    id: 'wordpress-plugins',
    name: 'Temas y Plugins para WordPress',
    image: wordpressPluginsImg,
  },
]

export function CertificatesWindow() {
  const { openImage } = useImageViewer()

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-2 rounded-icon border border-surface-border bg-surface px-3 py-2 text-xs text-ink-muted">
        <div className="flex items-center gap-2 font-mono">
          <FolderOpen
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
            strokeWidth={2}
          />
          <span>~/Desktop/Certificados</span>
        </div>
        <span>
          {CERTIFICATES.length}{' '}
          {CERTIFICATES.length === 1 ? 'certificado' : 'certificados'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CERTIFICATES.map((certificate) => (
          <CertificateCard
            key={certificate.id}
            certificate={certificate}
            onOpen={(item) =>
              openImage({
                src: item.image,
                alt: item.name,
                title: item.name,
              })
            }
          />
        ))}
      </div>
    </div>
  )
}

export default CertificatesWindow
