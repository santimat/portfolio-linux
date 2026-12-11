import { Cpu, Layers, Sparkles, Terminal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'

const TECH_GROUPS = [
  {
    id: 'core',
    titleKey: 'stackWindow.groups.core',
    icon: Terminal,
    items: ['React 19', 'TypeScript', 'Vite'],
  },
  {
    id: 'ui',
    titleKey: 'stackWindow.groups.ui',
    icon: Layers,
    items: ['Tailwind CSS v4', 'Framer Motion', 'Lucide Icons', 'Space Grotesk'],
  },
  {
    id: 'state',
    titleKey: 'stackWindow.groups.state',
    icon: Cpu,
    items: [
      'Zustand',
      'react-rnd',
      'YouTube IFrame API',
      'react-tweet',
      'Sonner',
      'Supabase',
      'Upstash Redis',
    ],
  },
  {
    id: 'tools',
    titleKey: 'stackWindow.groups.tools',
    icon: Sparkles,
    items: ['Gemini 4 Neon (Antigravity)', 'Orca IDE'],
  },
] as const

export function StackWindow() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-ink">
          {t('stackWindow.heading')}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {t('stackWindow.subtitle')}
        </p>
      </div>

      <div className="grid gap-2.5">
        {TECH_GROUPS.map((group) => {
          const Icon = group.icon
          return (
            <section
              key={group.id}
              className="rounded-icon border border-surface-border bg-surface p-3.5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                <Icon
                  aria-hidden="true"
                  className="h-4 w-4 text-ink-muted"
                  strokeWidth={2}
                />
                <h3>{t(group.titleKey)}</h3>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <Chip key={item}>{item}</Chip>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default StackWindow
