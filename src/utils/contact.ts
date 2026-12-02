import { toast } from 'sonner'

export const CONTACT_EMAIL = 'santinomaturo1@gmail.com'

// Copia el email y lo muestra siempre en un toast, con acceso directo al
// cliente de correo (si el portapapeles falla, el email igual queda visible)
export async function handleEmailContact() {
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
