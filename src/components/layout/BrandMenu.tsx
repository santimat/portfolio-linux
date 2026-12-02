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
import { toast } from 'sonner'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import xIcon from '@/assets/icons/x.svg'
import { PanelMenu } from '@/components/layout/PanelMenu'
import { useWindowActions } from '@/hooks/useWindows'

const CONTACT_EMAIL = 'santinomaturo1@gmail.com'

// Copia el email y lo muestra siempre en un toast, con acceso directo al
// cliente de correo (si el portapapeles falla, el email igual queda visible)
async function handleEmailContact() {
  let copied = false
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL)
    copied = true
  } catch {
    copied = false
  }

  toast(copied ? 'Email copiado' : 'Mi email', {
    description: CONTACT_EMAIL,
    duration: 8000,
    action: {
      label: 'Abrir correo',
      onClick: () => {
        window.location.href = `mailto:${CONTACT_EMAIL}`
      },
    },
  })
}

interface BrandMenuProps {
  className?: string
}

// Menú principal con tu nombre: atajos a lo importante del portfolio
export function BrandMenu({ className }: BrandMenuProps) {
  const { openWindow } = useWindowActions()

  return (
    <PanelMenu
      label="Menú de Santino Maturo"
      align="left"
      className={className}
      triggerClassName="gap-1.5 px-2 font-semibold text-ink!"
      items={[
        {
          id: 'about',
          label: 'Sobre mí',
          icon: User,
          onSelect: () =>
            openWindow({ id: 'about', title: 'Sobre mí', icon: User }),
        },
        {
          id: 'projects',
          label: 'Proyectos',
          icon: Folder,
          onSelect: () =>
            openWindow({ id: 'projects', title: 'Proyectos', icon: Folder }),
        },
        {
          id: 'certificates',
          label: 'Certificados',
          icon: Award,
          onSelect: () =>
            openWindow({
              id: 'certificates',
              title: 'Certificados',
              icon: Award,
            }),
        },
        {
          id: 'email',
          label: 'Escribime',
          icon: Mail,
          hint: 'Email',
          separatorBefore: true,
          onSelect: () => {
            void handleEmailContact()
          },
        },
        {
          id: 'feedback',
          label: 'Dejar feedback',
          icon: MessageSquare,
          onSelect: () =>
            openWindow({
              id: 'feedback',
              title: 'Feedback',
              icon: MessageSquare,
            }),
        },
        {
          id: 'github',
          label: 'GitHub',
          icon: githubIcon,
          separatorBefore: true,
          onSelect: () =>
            openWindow({ id: 'social-github', title: 'GitHub', icon: Code2 }),
        },
        {
          id: 'linkedin',
          label: 'LinkedIn',
          icon: linkedinIcon,
          invertIcon: true,
          onSelect: () =>
            openWindow({
              id: 'social-linkedin',
              title: 'LinkedIn',
              icon: BriefcaseBusiness,
            }),
        },
        {
          id: 'x',
          label: 'X',
          icon: xIcon,
          invertIcon: true,
          onSelect: () =>
            openWindow({ id: 'social-x', title: 'X', icon: AtSign }),
        },
      ]}
    >
      <span className="tracking-tight">Santino Maturo</span>
    </PanelMenu>
  )
}

export default BrandMenu
