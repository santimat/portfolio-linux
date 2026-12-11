import {
  AtSign,
  Award,
  BriefcaseBusiness,
  Code2,
  Folder,
  Mail,
  MessageSquare,
  User,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import { PanelMenu } from '@/components/layout/PanelMenu'
import { useWindowActions } from '@/hooks/useWindows'
import { handleEmailContact } from '@/utils/contact'

interface BrandMenuProps {
  className?: string
}

// Menú principal con tu nombre: atajos a lo importante del portfolio
export function BrandMenu({ className }: BrandMenuProps) {
  const { t } = useTranslation()
  const { openWindow } = useWindowActions()

  return (
    <PanelMenu
      label={t('brandMenu.ariaLabel')}
      align="left"
      className={className}
      triggerClassName="gap-1.5 px-2 font-semibold text-ink!"
      items={[
        {
          id: 'about',
          label: t('brandMenu.about'),
          icon: User,
          onSelect: () =>
            openWindow({ id: 'about', title: t('windows.about'), icon: User }),
        },
        {
          id: 'projects',
          label: t('brandMenu.projects'),
          icon: Folder,
          onSelect: () =>
            openWindow({
              id: 'projects',
              title: t('windows.projects'),
              icon: Folder,
            }),
        },
        {
          id: 'certificates',
          label: t('brandMenu.certificates'),
          icon: Award,
          onSelect: () =>
            openWindow({
              id: 'certificates',
              title: t('windows.certificates'),
              icon: Award,
            }),
        },
        {
          id: 'email',
          label: t('brandMenu.emailMe'),
          icon: Mail,
          hint: t('common.email'),
          separatorBefore: true,
          onSelect: () => {
            void handleEmailContact()
          },
        },
        {
          id: 'feedback',
          label: t('brandMenu.leaveFeedback'),
          icon: MessageSquare,
          onSelect: () =>
            openWindow({
              id: 'feedback',
              title: t('windows.feedback'),
              icon: MessageSquare,
            }),
        },
        {
          id: 'github',
          label: t('windows.github'),
          icon: githubIcon,
          separatorBefore: true,
          onSelect: () =>
            openWindow({
              id: 'social-github',
              title: t('windows.github'),
              icon: Code2,
            }),
        },
        {
          id: 'linkedin',
          label: t('windows.linkedin'),
          icon: linkedinIcon,
          invertIcon: true,
          onSelect: () =>
            openWindow({
              id: 'social-linkedin',
              title: t('windows.linkedin'),
              icon: BriefcaseBusiness,
            }),
        },
        {
          id: 'x',
          label: t('windows.x'),
          icon: xIcon,
          invertIcon: true,
          onSelect: () =>
            openWindow({ id: 'social-x', title: t('windows.x'), icon: AtSign }),
        },
      ]}
    >
      <span className="tracking-tight">Santino Maturo</span>
    </PanelMenu>
  )
}

export default BrandMenu
