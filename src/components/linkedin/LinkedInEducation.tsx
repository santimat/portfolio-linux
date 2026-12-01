import { GraduationCap } from 'lucide-react'
import { memo } from 'react'

const EDUCATION_ITEMS = [
  {
    degree: 'Licenciatura en Sistemas de Información',
    institution: 'Universidad de Luján',
    status: 'En curso · 2.° año',
    completed: false,
  },
  {
    degree: 'Tecnicatura Universitaria en Programación',
    institution: 'UTN · Facultad Regional San Nicolás',
    status: 'Finalizada',
    completed: true,
  },
]

export const LinkedInEducation = memo(function LinkedInEducation() {
  return (
    <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <GraduationCap
          aria-hidden="true"
          className="h-4 w-4 text-ink-muted"
          strokeWidth={2}
        />
        <h3>Formación</h3>
      </div>

      <div className="flex flex-col gap-2">
        {EDUCATION_ITEMS.map((item) => (
          <div
            key={item.degree}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-surface-border bg-void-50/50 px-3 py-2"
          >
            <div>
              <p className="text-sm font-medium text-ink">{item.degree}</p>
              <p className="text-xs text-ink-muted">{item.institution}</p>
            </div>
            <span
              className={`rounded-md border px-2 py-0.5 text-xs ${
                item.completed
                  ? 'border-state-success/30 bg-state-success/10 text-state-success'
                  : 'border-surface-border-hover bg-surface-active text-ink'
              }`}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
})

export default LinkedInEducation
