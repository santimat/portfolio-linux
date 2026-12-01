import { BriefcaseBusiness } from 'lucide-react'
import { memo } from 'react'

const ABOUT_PARAGRAPHS = [
  'Estudiante de Sistemas y Desarrollador de Software, en un principio orientado al desarrollo web fullstack. Comencé con el stack web básico y con el tiempo fui apuntando mi foco hacia el Backend.',
  'Actualmente desarrollo API RESTs con Java utilizando el framework de Spring Boot junto con JPA Hibernate. Además creo interfaces utilizando React.js junto con TypeScript.',
  'A lo largo de mi aprendizaje usé tecnologías como WordPress y Databricks, lenguajes de programación como PHP (desarrollando plugins, temas de WordPress y sitios web completos), Python (para análisis de datos) y C (scripts de gestión de archivos).',
  'En el último tiempo Rust llamó mi atención, así que en mis tiempos libres estoy aprendiendo más del lenguaje para poder poner en práctica algunos proyectos.',
  'Mi visión es seguir adquiriendo conocimientos y desarrollando las habilidades necesarias para desempeñarme como profesional.',
]

export const LinkedInAbout = memo(function LinkedInAbout() {
  return (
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
        {ABOUT_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
})

export default LinkedInAbout
