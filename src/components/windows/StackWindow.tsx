import { Cpu, Layers, ListTree, Sparkles, Terminal } from 'lucide-react'

const TECH_GROUPS = [
  {
    title: 'Core',
    icon: Terminal,
    items: ['React 19', 'TypeScript', 'Vite'],
  },
  {
    title: 'Interfaz y animaciones',
    icon: Layers,
    items: ['Tailwind CSS v4', 'Framer Motion', 'Lucide Icons', 'Space Grotesk'],
  },
  {
    title: 'Estado, escritorio e integraciones',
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
    title: 'Desarrollo asistido por IA',
    icon: Sparkles,
    items: ['Gemini 4 Neon (Antigravity)'],
  },
  {
    title: 'Entorno de desarrollo',
    icon: ListTree,
    items: ['Orca IDE'],
  },
]

export function StackWindow() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-medium text-ink">Stack del proyecto</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Portfolio interactivo inspirado en un escritorio Linux moderno,
          construido con las siguientes tecnologías.
        </p>
      </div>

      <div className="grid gap-2.5">
        {TECH_GROUPS.map((group) => {
          const Icon = group.icon
          return (
            <section
              key={group.title}
              className="rounded-icon border border-surface-border bg-surface p-3.5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                <Icon
                  aria-hidden="true"
                  className="h-4 w-4 text-ink-muted"
                  strokeWidth={2}
                />
                <h3>{group.title}</h3>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-surface-border bg-void-50/70 px-2.5 py-0.5 text-xs text-ink"
                  >
                    {item}
                  </span>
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
