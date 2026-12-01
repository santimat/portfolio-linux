import { BriefcaseBusiness, FolderOpen } from 'lucide-react'
import gestiONIcon from '@/assets/icons/gestiON.svg'
import nagareImg from '@/assets/img/nagare.webp'
import unluCorrelativas from "@/assets/icons/unlu-correlativas.svg"
import { ProjectCard, type ProjectItem } from '@/components/ProjectCard'
import { useBrowserWindow } from '@/hooks/useBrowserWindow'

const PROJECTS: ProjectItem[] = [
  {
    id: 'gestion',
    name: 'gestiON',
    description: 'Landing page del sistema de gestión gestiON.',
    url: 'https://gestion-landing.vercel.app/',
    iconSrc: gestiONIcon,
  },
  {
    id: 'portfolio-pdf-json',
    name: 'Portfolio PDF via JSON',
    description:
      'Portfolio en formato PDF generado dinámicamente a partir de JSON.',
    url: 'https://santinomaturo.dev',
    icon: BriefcaseBusiness,
  },
  {
    id:"unlu-correlativas",
    name: "Unlu Correlativas",
    description: "Mapa interactivo para visualizar plan de estudio de las carreras de la UNLU",
    url: "https://unlu-correlativas.vercel.app/",
    iconSrc: unluCorrelativas,
  },
  {
    id: 'nagare-landing',
    name: 'Nagare landing',
    description: 'Landing page de Nagare Studio.',
    url: 'https://nagarestudio.site',
    iconSrc: nagareImg,
  },
]

export function ProjectsWindow() {
  const { openBrowser } = useBrowserWindow()

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-2 rounded-icon border border-surface-border bg-surface px-3 py-2 text-xs text-ink-muted">
        <div className="flex items-center gap-2 font-mono">
          <FolderOpen
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
            strokeWidth={2}
          />
          <span>~/Desktop/Proyectos</span>
        </div>
        <span>
          {PROJECTS.length}{' '}
          {PROJECTS.length === 1 ? 'proyecto' : 'proyectos'}
        </span>
      </div>

      {PROJECTS.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-icon border border-dashed border-surface-border bg-surface/50 p-8 text-center">
          <FolderOpen
            aria-hidden="true"
            className="h-8 w-8 text-ink-faint"
            strokeWidth={1.6}
          />
          <p className="text-sm font-medium text-ink">Carpeta vacía</p>
          <p className="max-w-xs text-xs text-ink-muted">
            Próximamente vas a poder abrir distintos proyectos web desde acá en
            el navegador integrado.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={(item) =>
                openBrowser({
                  url: item.url,
                  title: item.name,
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ProjectsWindow
