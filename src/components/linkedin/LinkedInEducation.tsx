import { GraduationCap } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

const EDUCATION_ITEMS = [
  {
    id: 'unlu',
    degreeKey: 'about.education.unluDegree',
    institutionKey: 'about.education.unluInstitution',
    statusKey: 'about.education.unluStatus',
    completed: false,
  },
  {
    id: 'utn',
    degreeKey: 'about.education.utnDegree',
    institutionKey: 'about.education.utnInstitution',
    statusKey: 'about.education.utnStatus',
    completed: true,
  },
] as const

export const LinkedInEducation = memo(function LinkedInEducation() {
  const { t } = useTranslation()

  return (
    <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <GraduationCap
          aria-hidden="true"
          className="h-4 w-4 text-ink-muted"
          strokeWidth={2}
        />
        <h3>{t('linkedin.educationHeading')}</h3>
      </div>

      <ol className="relative flex flex-col gap-3.5 pl-5">
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[5px] top-2 w-px bg-surface-border"
        />
        {EDUCATION_ITEMS.map((item) => (
          <li key={item.id} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-5 top-1 h-3 w-3 rounded-full ring-4 ring-surface ${
                item.completed
                  ? 'bg-state-success'
                  : 'bg-accent shadow-accent-glow'
              }`}
            />
            <p className="text-sm font-medium leading-snug text-ink">
              {t(item.degreeKey)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t(item.institutionKey)}
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                item.completed ? 'text-state-success' : 'text-ink'
              }`}
            >
              {t(item.statusKey)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
})

export default LinkedInEducation
