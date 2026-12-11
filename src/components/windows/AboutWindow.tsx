import {
  BriefcaseBusiness,
  Code2,
  Database,
  Layout,
  type LucideIcon,
  Mail,
  Server,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import githubIcon from '@/assets/icons/github.svg'
import linkedinIcon from '@/assets/icons/linkedin.svg'
import { Chip } from '@/components/ui/Chip'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { useImageViewer } from '@/hooks/useImageViewer'
import { useWindowActions } from '@/hooks/useWindows'
import {
  ME_AVATAR_FALLBACK,
  ME_AVATAR_FULL,
  ME_AVATAR_SRCSET,
} from '@/utils/avatarImage'
import { handleEmailContact } from '@/utils/contact'

interface TechGroup {
  id: string
  titleKey: 'about.techGroups.backend' | 'about.techGroups.frontend' | 'about.techGroups.data'
  icon: LucideIcon
  items: string[]
  translateLastItemKey?: 'about.dataAnalysisSkill'
}

const TECH_GROUPS: TechGroup[] = [
  {
    id: 'backend',
    titleKey: 'about.techGroups.backend',
    icon: Server,
    items: ['Java', 'Spring Boot', 'JPA', 'SQL'],
  },
  {
    id: 'frontend',
    titleKey: 'about.techGroups.frontend',
    icon: Layout,
    items: ['TypeScript', 'React.js', 'TailwindCSS', 'Zustand'],
  },
  {
    id: 'data',
    titleKey: 'about.techGroups.data',
    icon: Database,
    items: ['Python', 'Pandas', 'Databricks'],
    translateLastItemKey: 'about.dataAnalysisSkill',
  },
]

const EDUCATION = [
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

const SECTION_CLASS =
  'flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-4'
const SECTION_TITLE_CLASS =
  'text-xs font-semibold uppercase tracking-wider text-ink-muted'

export function AboutWindow() {
  const { t } = useTranslation()
  const { openImage } = useImageViewer()
  const { openWindow } = useWindowActions()
  const isMobile = useWindowVariant() === 'mobile'

  const ctaHeight = isMobile ? 'min-h-11 px-4' : 'px-3 py-2'

  return (
    <div className="flex flex-col gap-5">
      {/* Encabezado: quién sos, qué hacés y cómo contactarte */}
      <header className="flex flex-col gap-4 @[520px]:flex-row @[520px]:items-center @[520px]:gap-5">
        <button
          type="button"
          onClick={() =>
            openImage({
              src: ME_AVATAR_FULL,
              alt: 'Santino Maturo',
              title: 'me.webp',
            })
          }
          aria-label={t('common.viewProfilePhotoLarge')}
          className={`relative shrink-0 cursor-pointer overflow-hidden rounded-full border border-surface-border-hover bg-surface pt-1.5 transition-colors duration-150 hover:border-ink/40 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            isMobile ? 'h-28 w-28' : 'h-24 w-24'
          }`}
        >
          <img
            src={ME_AVATAR_FALLBACK}
            srcSet={ME_AVATAR_SRCSET}
            sizes={isMobile ? '112px' : '96px'}
            alt=""
            draggable={false}
            className="h-full w-full object-contain"
          />
        </button>

        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-ink">
              Santino Maturo
            </h2>
            <p className="mt-1 text-[15px] text-ink-muted">
              {t('about.role')}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleEmailContact()}
              className={`flex cursor-pointer items-center gap-2 rounded-lg bg-accent text-sm font-medium text-white shadow-accent-glow transition-colors hover:bg-accent-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isMobile ? 'min-h-11 px-4' : 'px-3.5 py-2'
              }`}
            >
              <Mail aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              {t('about.emailMe')}
            </button>
            <button
              type="button"
              onClick={() =>
                openWindow({
                  id: 'social-github',
                  title: t('windows.github'),
                  icon: Code2,
                })
              }
              className={`flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border bg-surface text-sm font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${ctaHeight}`}
            >
              <img
                src={githubIcon}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-4 w-4 object-contain"
              />
              {t('windows.github')}
            </button>
            <button
              type="button"
              onClick={() =>
                openWindow({
                  id: 'social-linkedin',
                  title: t('windows.linkedin'),
                  icon: BriefcaseBusiness,
                })
              }
              className={`flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border bg-surface text-sm font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${ctaHeight}`}
            >
              <img
                src={linkedinIcon}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="icon-adaptive h-4 w-4 object-contain"
              />
              {t('windows.linkedin')}
            </button>
          </div>
        </div>
      </header>

      {/* En ventanas anchas: bio y tecnologías en una fila pareja, estudios abajo */}
      <div className="grid gap-4 @[800px]:grid-cols-2">
        <section aria-labelledby="about-me-heading" className={SECTION_CLASS}>
          <h3 id="about-me-heading" className={SECTION_TITLE_CLASS}>
            {t('about.heading')}
          </h3>

          <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
            <p>{t('about.bio1')}</p>
            <p>{t('about.bio2')}</p>
          </div>
        </section>

      <section
          aria-labelledby="technologies-heading"
          className={SECTION_CLASS}
        >
          <h3 id="technologies-heading" className={SECTION_TITLE_CLASS}>
            {t('about.technologiesHeading')}
          </h3>

          <div className="flex flex-col gap-3">
            {TECH_GROUPS.map((group) => {
              const Icon = group.icon
              const items = group.translateLastItemKey
                ? [...group.items, t(group.translateLastItemKey)]
                : group.items
              return (
                <div key={group.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                    <Icon
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-ink-muted"
                      strokeWidth={2}
                    />
                    {t(group.titleKey)}
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {items.map((tech) => (
                      <li key={tech}>
                        <Chip>{tech}</Chip>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        <section
          aria-labelledby="education-heading"
          className={`${SECTION_CLASS} @[800px]:col-span-2`}
        >
          <h3 id="education-heading" className={SECTION_TITLE_CLASS}>
            {t('about.educationHeading')}
          </h3>

          {/* Línea de tiempo: punto verde = finalizada, acento = en curso */}
          <ol className="relative flex flex-col gap-4 pl-5 @[800px]:grid @[800px]:grid-cols-2 @[800px]:gap-6">
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-[5px] top-2 w-px bg-surface-border @[800px]:hidden"
            />
            {EDUCATION.map((item) => (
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
      </div>
    </div>
  )
}

export default AboutWindow
