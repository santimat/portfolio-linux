import { memo } from 'react'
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
  const { openImage } = useImageViewer()

  return (
    <SocialProfileHeader
      name="Santino Maturo"
      subtitle="Estudiante de Sistemas · Desarrollador de Software"
      profileUrl={profileUrl}
      networkLabel="LinkedIn"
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
