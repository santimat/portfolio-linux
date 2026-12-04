import { BriefcaseBusiness, FolderOpen, HeartPulse } from 'lucide-react'
import { useState } from 'react'
import gestiONIcon from '@/assets/icons/gestiON.svg'
import unluCorrelativas from '@/assets/icons/unlu-correlativas.svg'
import nagareImg from '@/assets/img/nagare.webp'
import gestionPreview from '@/assets/img/projects/gestion.jpg'
import nagarePreview from '@/assets/img/projects/nagare.jpg'
import rejuntePreview from '@/assets/img/projects/rejunte.jpg'
import unluPreview from '@/assets/img/projects/unlu-correlativas.jpg'
import rejunteImg from '@/assets/img/rejunte.webp'
import { FolderBar, type FolderView } from '@/components/FolderBar'
import { ProjectCard, type ProjectItem } from '@/components/ProjectCard'
import { useBrowserWindow } from '@/hooks/useBrowserWindow'

const PROJECTS: ProjectItem[] = [
  {
    id: 'gestion',
    name: 'gestiON',
    description:
      'Landing de gestiON, un sistema de stock y ventas pensado para comercios.',
    url: 'https://gestion-landing.vercel.app/',
    iconSrc: gestiONIcon,
    preview: gestionPreview,
    tech: ['Astro'],
    featured: true,
  },
  {
    id: 'rejunte',
    name: 'Rejunte',
    description:
      'Enviá una foto, video, audio o texto con tus ingredientes y recibí recetas posibles al instante.',
    url: 'https://rejunte-bot-frontend.vercel.app/',
    iconSrc: rejunteImg,
    adaptiveIcon: true,
    preview: rejuntePreview,
    tech: ['Next.js'],
  },
  {
    id: 'unlu-correlativas',
    name: 'Unlu Correlativas',
    description:
      'Mapa interactivo de correlativas de la Licenciatura en Sistemas (UNLu): requisitos por cuatrimestre, plan y calendario.',
    url: 'https://unlu-correlativas.vercel.app/',
    iconSrc: unluCorrelativas,
    preview: unluPreview,
    tech: ['Astro'],
  },
  {
    id: 'nagare-landing',
    name: 'Nagare landing',
    description:
      'Landing de Nagare Studio, soluciones digitales para empresas y particulares.',
    url: 'https://nagarestudio.site',
    iconSrc: nagareImg,
    preview: nagarePreview,
    tech: ['Astro'],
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
    id:"data-analysis-mental-health",
    name: "Analisis de datos, Salud mental y burnout",
    description: "Resultados encontrados del analisis de una dataset de salud mental y burnout en trabajadores del mundo tech 2026",
    url:"https://mental-health.nagarestudio.site/",
    icon: HeartPulse,
  }
]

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
  const { openBrowser } = useBrowserWindow()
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
      title: item.name,
    })

  return (
    <div className="flex flex-1 flex-col gap-4">
      <FolderBar
        path="~/Desktop/Proyectos"
        count={PROJECTS.length}
        singular="proyecto"
        plural="proyectos"
        view={view}
        onViewChange={handleViewChange}
      />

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
