import { ArrowUpRight, Globe, type LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { FolderView } from '@/components/FolderBar'
import { Chip } from '@/components/ui/Chip'
import { useWindowVariant } from '@/components/windows/windowVariant'

export interface ProjectItem {
  id: string
  name: string
  description?: string
  url: string
  icon?: LucideIcon
  iconSrc?: string
  adaptiveIcon?: boolean
  preview?: string
  tech?: string[]
  featured?: boolean
}

interface ProjectCardProps {
  project: ProjectItem
  view: FolderView
  onOpen: (project: ProjectItem) => void
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function ProjectIcon({
  project,
  className,
}: {
  project: ProjectItem
  className: string
}) {
  const Icon = project.icon ?? Globe
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-surface-border bg-void-50/70 text-ink-muted ${className}`}
    >
      {project.iconSrc ? (
        <img
          src={project.iconSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-contain p-0.5 ${
            project.adaptiveIcon ? 'icon-adaptive' : ''
          }`}
        />
      ) : (
        <Icon aria-hidden="true" className="h-[60%] w-[60%]" strokeWidth={2} />
      )}
    </span>
  )
}

// Preview del sitio; si no hay captura, el ícono sobre un fondo neutro
function ProjectPreview({
  project,
  previewAlt,
}: {
  project: ProjectItem
  previewAlt: string
}) {
  if (project.preview) {
    return (
      <img
        src={project.preview}
        alt={previewAlt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover object-top transition-[filter] duration-200 group-hover:brightness-110"
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,color-mix(in_srgb,var(--color-accent)_22%,transparent),transparent_70%)]">
      <ProjectIcon project={project} className="h-12 w-12 p-1.5" />
    </div>
  )
}

function TechChips({
  tech,
  compact = false,
}: {
  tech?: string[]
  compact?: boolean
}) {
  if (!tech || tech.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tech.map((item) => (
        <li key={item}>
          <Chip
            tone="muted"
            className={compact ? 'px-2 py-px text-[11px]' : ''}
          >
            {item}
          </Chip>
        </li>
      ))}
    </ul>
  )
}

const CARD_BASE =
  'group relative cursor-pointer overflow-hidden rounded-icon border border-surface-border bg-surface text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export const ProjectCard = memo(function ProjectCard({
  project,
  view,
  onOpen,
}: ProjectCardProps) {
  const { t } = useTranslation()
  const hostname = getHostname(project.url)
  const isMobile = useWindowVariant() === 'mobile'
  const translatedName = t(`projects.items.${project.id}.name`, {
    defaultValue: project.name,
  })
  const translatedDescription = project.description
    ? t(`projects.items.${project.id}.description`, {
        defaultValue: project.description,
      })
    : undefined
  const previewAlt = t('projects.previewAlt', { name: translatedName })

  if (isMobile) {
    return (
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="group relative flex w-full cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-surface-border bg-surface p-4 text-left transition-colors active:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {project.preview && (
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl border border-surface-border bg-void-50/60">
            <ProjectPreview project={project} previewAlt={previewAlt} />
            {project.featured && (
              <span className="absolute left-2.5 top-2.5 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-white shadow-accent-glow">
                {t('common.featured')}
              </span>
            )}
          </div>
        )}

        <div className="flex items-start gap-3">
          <ProjectIcon project={project} className="h-12 w-12 rounded-xl p-2" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-base font-semibold leading-snug text-ink">
                {translatedName}
              </p>
              {project.featured && !project.preview && (
                <span className="shrink-0 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-white">
                  {t('common.featured')}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-ink-faint">{hostname}</p>
          </div>

          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-surface-border bg-void-50/60 text-ink-muted"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>

        {translatedDescription && (
          <p className="text-sm leading-relaxed text-ink-muted">
            {translatedDescription}
          </p>
        )}

        <TechChips tech={project.tech} />
      </button>
    )
  }

  if (view === 'list') {
    return (
      <button
        type="button"
        onClick={() => onOpen(project)}
        className={`${CARD_BASE} flex items-center gap-3 p-2.5`}
      >
        <div className="aspect-16/10 w-24 shrink-0 overflow-hidden rounded-md border border-surface-border bg-void-50/60">
          <ProjectPreview project={project} previewAlt={previewAlt} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-sm font-medium text-ink">{translatedName}</p>
          {translatedDescription && (
            <p className="line-clamp-1 text-xs text-ink-muted">
              {translatedDescription}
            </p>
          )}
          <TechChips tech={project.tech} compact />
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink"
          strokeWidth={2}
        />
      </button>
    )
  }

  // Destacado: cuando entran dos columnas ocupa ambas, con preview panorámica
  const featuredLayout = project.featured ? '@[440px]:col-span-2' : ''

  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className={`${CARD_BASE} flex flex-col ${featuredLayout}`}
    >
      <div
        className={`relative aspect-16/10 w-full shrink-0 overflow-hidden border-surface-border bg-void-50/60 ${
          project.featured
            ? 'border-b @[440px]:aspect-21/9'
            : 'border-b'
        }`}
      >
        <ProjectPreview project={project} previewAlt={previewAlt} />

        {project.featured && (
          <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-white shadow-accent-glow">
            {t('common.featured')}
          </span>
        )}

        <span
          aria-hidden="true"
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
        <div className="flex min-w-0 items-center gap-2">
          <ProjectIcon project={project} className="h-6 w-6" />
          <p className="truncate text-sm font-medium text-ink">{translatedName}</p>
        </div>

        {translatedDescription && (
          <p
            className={`text-xs leading-relaxed text-ink-muted ${
              project.featured ? 'line-clamp-3' : 'line-clamp-2'
            }`}
          >
            {translatedDescription}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-1">
          <TechChips tech={project.tech} compact />
          <span className="truncate font-mono text-[11px] text-ink-faint">
            {hostname}
          </span>
        </div>
      </div>
    </button>
  )
})

export default ProjectCard
