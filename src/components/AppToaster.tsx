import { Toaster } from 'sonner'
import { useTheme } from '@/hooks/useTheme'

interface AppToasterProps {
  isMobile?: boolean
}

export function AppToaster({ isMobile = false }: AppToasterProps) {
  const { resolvedTheme } = useTheme()

  return (
    <Toaster
      theme={resolvedTheme}
      position={isMobile ? 'top-center' : 'top-right'}
      offset={
        isMobile
          ? { top: 'calc(3rem + env(safe-area-inset-top, 0px))' }
          : { top: 44, right: 16 }
      }
      mobileOffset={
        isMobile
          ? {
              top: 'calc(3rem + env(safe-area-inset-top, 0px))',
              left: 16,
              right: 16,
            }
          : undefined
      }
      toastOptions={{
        style: {
          background: 'var(--color-void-50)',
          border: '1px solid var(--color-surface-border-hover)',
          color: 'var(--color-ink)',
          backdropFilter: 'blur(20px)',
          fontFamily: 'var(--font-sans)',
        },
      }}
    />
  )
}

export default AppToaster
