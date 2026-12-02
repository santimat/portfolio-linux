import meImg from '@/assets/img/me.webp'
import { useImageViewer } from '@/hooks/useImageViewer'

const TECHNOLOGIES = [
  'TypeScript',
  'Java',
  "Python",
  "Pandas",
  "DataBricks",
  "Data Analysis",
  'Spring Boot',
  'React.js',
  'TailwindCSS',
  'Zustand',
  'SQL',
  'JPA',
]

const EDUCATION = [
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

export function AboutWindow() {
  const { openImage } = useImageViewer()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() =>
            openImage({
              src: meImg,
              alt: 'Santino Maturo',
              title: 'me.webp',
            })
          }
          aria-label="Ver foto de perfil en grande"
          className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full border border-surface-border-hover bg-surface pt-1 transition-transform duration-150 hover:scale-105 hover:border-ink/40"
        >
          <img
            src={meImg}
            alt="Foto de perfil"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </button>
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-baseline gap-x-2 text-lg font-medium leading-snug text-ink">
            <span>Santino Maturo</span>
            <span className="text-sm font-normal text-ink-muted sm:text-base">
              Software Developer
            </span>
          </h2>
          <p className="mt-0.5 text-sm text-ink-muted">@santimat</p>
        </div>
      </div>

      <section
        aria-labelledby="about-me-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-4"
      >
        <h3 id="about-me-heading" className="text-sm font-medium text-ink">
          Sobre mí
        </h3>

        <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
          <p>
            Soy <span className="text-ink">Técnico Programador</span> y{' '}
            <span className="text-ink">estudiante de Sistemas de Información</span>. Mi enfoque
            principal está en el desarrollo web{' '}
            <span className="text-ink">fullstack</span>, con un mayor interés
            por el <span className="text-ink">backend</span>, donde disfruto
            diseñar arquitecturas limpias, construir APIs y trabajar en la
            lógica detrás de cada aplicación.
          </p>
          <p>
            Aunque mis inicios fueron en el mundo web, me interesa mucho
            experimentar con el desarrollo de sistemas fuera del navegador y
            profundizar en cómo funcionan las cosas por dentro. Soy un
            apasionado de la tecnología en todas sus formas y siempre busco
            aprender algo nuevo.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            'Técnico Programador',
            'Estudiante de Sistemas',
            'Fullstack · Foco Backend',
            'Sistemas fuera del navegador',
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-surface-border bg-void-50/70 px-2.5 py-0.5 text-xs text-ink"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="technologies-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-4"
      >
        <h3 id="technologies-heading" className="text-sm font-medium text-ink">
          Tecnologías
        </h3>

        <div className="flex flex-wrap gap-2">
          {TECHNOLOGIES.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-surface-border bg-void-50/70 px-3 py-1 text-xs font-medium text-ink"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="education-heading"
        className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-4"
      >
        <h3 id="education-heading" className="text-sm font-medium text-ink">
          Estudios
        </h3>

        <div className="flex flex-col gap-2.5">
          {EDUCATION.map((item) => (
            <div
              key={item.degree}
              className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-surface-border bg-void-50/50 px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink">{item.degree}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {item.institution}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-md border px-2.5 py-0.5 text-xs font-medium ${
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
    </div>
  )
}

export default AboutWindow
