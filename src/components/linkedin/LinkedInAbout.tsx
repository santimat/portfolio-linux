import { BriefcaseBusiness } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

export const LinkedInAbout = memo(function LinkedInAbout() {
  const { t } = useTranslation()
  const paragraphs = t('linkedin.aboutParagraphs', {
    returnObjects: true,
  }) as string[]

  return (
    <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <BriefcaseBusiness
          aria-hidden="true"
          className="h-4 w-4 text-ink-muted"
          strokeWidth={2}
        />
        <h3>{t('linkedin.aboutHeading')}</h3>
      </div>

      <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
})

export default LinkedInAbout
