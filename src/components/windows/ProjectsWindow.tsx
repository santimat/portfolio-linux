import { FolderOpen } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FolderBar, type FolderView } from '@/components/FolderBar'
import { ProjectCard, type ProjectItem } from '@/components/ProjectCard'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { PROJECTS } from '@/data/projects'
import { useBrowserWindow } from '@/hooks/useBrowserWindow'

const VIEW_STORAGE_KEY = 'projects-view'

function readStoredView(): FolderView {
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === 'list'
      ? 'list'
      : 'grid'
  } catch {
    return 'grid'
  }
}

export function ProjectsWindow() {
  const { t } = useTranslation()
  const { openBrowser } = useBrowserWindow()
  const isMobile = useWindowVariant() === 'mobile'
  const [view, setView] = useState<FolderView>(readStoredView)

  const handleViewChange = (nextView: FolderView) => {
    setView(nextView)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, nextView)
    } catch {
      // Sin almacenamiento disponible: la vista vale solo para esta sesión
    }
  }

  const openProject = (item: ProjectItem) =>
    openBrowser({
      url: item.url,
      title: t(`projects.items.${item.id}.name`, { defaultValue: item.name }),
    })

  return (
    <div className="flex flex-1 flex-col gap-4">
      {!isMobile && (
        <FolderBar
          path={t('projects.folderPath')}
          count={PROJECTS.length}
          singular={t('projects.singular')}
          plural={t('projects.plural')}
          view={view}
          onViewChange={handleViewChange}
        />
      )}

      {PROJECTS.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-icon border border-dashed border-surface-border bg-surface/50 p-8 text-center">
          <FolderOpen
            aria-hidden="true"
            className="h-8 w-8 text-ink-faint"
            strokeWidth={1.6}
          />
          <p className="text-sm font-medium text-ink">
            {t('projects.emptyTitle')}
          </p>
          <p className="max-w-xs text-xs text-ink-muted">
            {t('projects.emptyDescription')}
          </p>
        </div>
      ) : isMobile ? (
        <div className="flex flex-col gap-3.5">
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              view="list"
              onOpen={openProject}
            />
          ))}
        </div>
      ) : view === 'list' ? (
        <div className="flex flex-col gap-2">
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              view="list"
              onOpen={openProject}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 @[440px]:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              view="grid"
              onOpen={openProject}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ProjectsWindow
