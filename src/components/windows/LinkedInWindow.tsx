import {
  BriefcaseBusiness,
  ExternalLink,
  GraduationCap,
  Newspaper,
} from 'lucide-react'
import bannerImg from '@/assets/img/linkeding-landscape.webp'
import profileImg from '@/assets/img/real-me.webp'
import { useImageViewer } from '@/hooks/useImageViewer'

const LINKEDIN_URL = 'https://www.linkedin.com/in/santimat/'
const LATEST_POST_URL = 'https://lnkd.in/p/dvEqTVB2'

export function LinkedInWindow() {
  const { openImage } = useImageViewer()

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-icon border border-surface-border bg-surface">
        <div className="relative h-28 w-full overflow-hidden border-b border-surface-border">
          <img
            src={bannerImg}
            alt="Banner de LinkedIn"
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent"
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-4">
          <div className="-mt-10 flex items-end gap-3.5">
            <button
              type="button"
              onClick={() =>
                openImage({
                  src: profileImg,
                  alt: 'Santino Maturo',
                  title: 'real-me.webp',
                })
              }
              aria-label="Ver foto de perfil en grande"
              className="relative z-10 h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-void-50 bg-surface shadow-dock transition-transform duration-150 hover:scale-105"
            >
              <img
                src={profileImg}
                alt="Santino Maturo"
                draggable={false}
                className="h-full w-full scale-125 object-cover object-[50%_26%]"
              />
            </button>
            <div className="pb-0.5">
              <h2 className="text-base font-medium text-ink">Santino Maturo</h2>
              <p className="text-xs text-ink-muted">
                Estudiante de Sistemas · Desarrollador de Software
              </p>
            </div>
          </div>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
          >
            <span>Abrir en LinkedIn</span>
            <ExternalLink
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
          </a>
        </div>
      </div>

      <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <BriefcaseBusiness
            aria-hidden="true"
            className="h-4 w-4 text-ink-muted"
            strokeWidth={2}
          />
          <h3>Acerca de</h3>
        </div>
        <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
          <p>
            Estudiante de Sistemas y Desarrollador de Software, en un principio
            orientado al desarrollo web fullstack. Comencé con el stack web
            básico y con el tiempo fui apuntando mi foco hacia el Backend.
          </p>
          <p>
            Actualmente desarrollo API RESTs con Java utilizando el framework de
            Spring Boot junto con JPA Hibernate. Además creo interfaces
            utilizando React.js junto con TypeScript.
          </p>
          <p>
            A lo largo de mi aprendizaje usé tecnologías como WordPress y
            Databricks, lenguajes de programación como PHP (desarrollando
            plugins, temas de WordPress y sitios web completos), Python (para
            análisis de datos) y C (scripts de gestión de archivos).
          </p>
          <p>
            En el último tiempo Rust llamó mi atención, así que en mis tiempos
            libres estoy aprendiendo más del lenguaje para poder poner en
            práctica algunos proyectos.
          </p>
          <p>
            Mi visión es seguir adquiriendo conocimientos y desarrollando las
            habilidades necesarias para desempeñarme como profesional.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink">
          <Newspaper
            aria-hidden="true"
            className="h-4 w-4 text-ink-muted"
            strokeWidth={2}
          />
          <h3>Última publicación</h3>
        </div>

        <a
          href={LATEST_POST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-3 rounded-lg border border-surface-border bg-void-50/50 px-3.5 py-3 transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">
              Ver publicación reciente en LinkedIn
            </p>
            <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">
              {LATEST_POST_URL}
            </p>
          </div>
          <ExternalLink
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink"
            strokeWidth={2}
          />
        </a>
      </section>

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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-surface-border bg-void-50/50 px-3 py-2">
            <div>
              <p className="text-sm font-medium text-ink">
                Licenciatura en Sistemas de Información
              </p>
              <p className="text-xs text-ink-muted">Universidad de Luján</p>
            </div>
            <span className="rounded-md border border-surface-border-hover bg-surface-active px-2 py-0.5 text-xs text-ink">
              En curso · 2.° año
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-surface-border bg-void-50/50 px-3 py-2">
            <div>
              <p className="text-sm font-medium text-ink">
                Tecnicatura Universitaria en Programación
              </p>
              <p className="text-xs text-ink-muted">
                UTN · Facultad Regional San Nicolás
              </p>
            </div>
            <span className="rounded-md border border-state-success/30 bg-state-success/10 px-2 py-0.5 text-xs text-state-success">
              Finalizada
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LinkedInWindow
