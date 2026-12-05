import desarrolloWebImg from '@/assets/img/desarrollo-web-completo.webp'
import javascriptModernoImg from '@/assets/img/javascript-moderno.webp'
import wordpressPluginsImg from '@/assets/img/wordpress-plugins.webp'
import {
  CertificateCard,
  type CertificateItem,
} from '@/components/CertificateCard'
import { FolderBar } from '@/components/FolderBar'
import { useWindowVariant } from '@/components/windows/windowVariant'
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
  const isMobile = useWindowVariant() === 'mobile'

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!isMobile && (
        <FolderBar
          path="~/Desktop/Certificados"
          count={CERTIFICATES.length}
          singular="certificado"
          plural="certificados"
        />
      )}

      <div
        className={
          isMobile
            ? 'flex flex-col gap-3.5'
            : 'grid grid-cols-1 gap-3 @[440px]:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]'
        }
      >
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
