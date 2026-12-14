import { useTranslation } from 'react-i18next'
import certificadoUtnTupImg from '@/assets/img/certificado-curso-utn-tup.webp'
import desarrolloWebImg from '@/assets/img/desarrollo-web-completo.webp'
import hackatonUtnPachecoImg from '@/assets/img/hackaton-utn-pacheco.webp'
import javascriptModernoImg from '@/assets/img/javascript-moderno.webp'
import wordpressPluginsImg from '@/assets/img/wordpress-plugins.webp'
import {
  CertificateCard,
  type CertificateItem,
} from '@/components/CertificateCard'
import { FolderBar } from '@/components/FolderBar'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { useImageViewer } from '@/hooks/useImageViewer'

const CERTIFICATES = [
  {
    id: 'certificado-curso-utn-tup',
    nameKey: 'certificates.items.utnTup',
    image: certificadoUtnTupImg,
  },
  {
    id: 'hackaton-utn-pacheco',
    nameKey: 'certificates.items.hackathonUtnPacheco',
    image: hackatonUtnPachecoImg,
  },
  {
    id: 'javascript-moderno',
    nameKey: 'certificates.items.js',
    image: javascriptModernoImg,
  },
  {
    id: 'desarrollo-web-completo',
    nameKey: 'certificates.items.web',
    image: desarrolloWebImg,
  },
  {
    id: 'wordpress-plugins',
    nameKey: 'certificates.items.wp',
    image: wordpressPluginsImg,
  },
] as const

export function CertificatesWindow() {
  const { t } = useTranslation()
  const { openImage } = useImageViewer()
  const isMobile = useWindowVariant() === 'mobile'

  const certificates: CertificateItem[] = CERTIFICATES.map((cert) => ({
    id: cert.id,
    name: t(cert.nameKey),
    image: cert.image,
  }))

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!isMobile && (
        <FolderBar
          path={t('certificates.folderPath')}
          count={certificates.length}
          singular={t('certificates.singular')}
          plural={t('certificates.plural')}
        />
      )}

      <div
        className={
          isMobile
            ? 'flex flex-col gap-3.5'
            : 'grid grid-cols-1 gap-3 @[440px]:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]'
        }
      >
        {certificates.map((certificate) => (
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
