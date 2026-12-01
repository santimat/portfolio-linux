import { Globe, type LucideIcon } from 'lucide-react'
import { memo } from 'react'

export interface ProjectItem {
  id: string
  name: string
  description?: string
  url: string
  icon?: LucideIcon
  iconSrc?: string
}

interface ProjectCardProps {
  project: ProjectItem
  onOpen: (project: ProjectItem) => void
}

export const ProjectCard = memo(function ProjectCard({
  project,
  onOpen,
}: ProjectCardProps) {
  const Icon = project.icon ?? Globe

  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="group flex cursor-pointer flex-col items-start gap-2 rounded-icon border border-surface-border bg-surface p-3.5 text-left transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
    >
      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-surface-border bg-void-50/70 text-ink-muted transition-colors group-hover:text-ink">
        {project.iconSrc ? (
          <img
            src={project.iconSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className="h-full w-full object-contain p-0.5"
          />
        ) : (
          <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
        )}
      </span>
      <div className="min-w-0 w-full">
        <p className="truncate text-sm font-medium text-ink">{project.name}</p>
        {project.description && (
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">
            {project.description}
          </p>
        )}
      </div>
    </button>
  )
})

export default ProjectCard
