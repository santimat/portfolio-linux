import { Toaster } from 'sonner'
import { useTheme } from '@/hooks/useTheme'

export function AppToaster() {
  const { resolvedTheme } = useTheme()

  return (
    <Toaster
      theme={resolvedTheme}
      position="top-right"
      offset={{ top: 44, right: 16 }}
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
