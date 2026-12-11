import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import bannerImg from '@/assets/img/linkeding-landscape.webp'
import profileImg from '@/assets/img/real-me.webp'
import { SocialProfileHeader } from '@/components/SocialProfileHeader'
import { useImageViewer } from '@/hooks/useImageViewer'

interface LinkedInHeaderProps {
  profileUrl: string
}

export const LinkedInHeader = memo(function LinkedInHeader({
  profileUrl,
}: LinkedInHeaderProps) {
  const { t } = useTranslation()
  const { openImage } = useImageViewer()

  return (
    <SocialProfileHeader
      name="Santino Maturo"
      subtitle={t('linkedin.subtitle')}
      profileUrl={profileUrl}
      networkLabel={t('windows.linkedin')}
      avatarSrc={profileImg}
      avatarClassName="scale-125 object-[50%_26%]"
      bannerSrc={bannerImg}
      onAvatarClick={() =>
        openImage({
          src: profileImg,
          alt: 'Santino Maturo',
          title: 'real-me.webp',
        })
      }
    />
  )
})

export default LinkedInHeader
