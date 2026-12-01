import { ExternalLink, Pin } from 'lucide-react'
import meImg from '@/assets/img/me.webp'

const X_URL = 'https://x.com/sant1mat'

export function XWindow() {
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-icon border border-surface-border bg-surface">
        <div
          aria-hidden="true"
          className="h-20 w-full bg-gradient-to-r from-accent/40 via-void-100/70 to-accent-dim/35"
        />

        <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-4">
          <div className="-mt-9 flex items-end gap-3.5">
            <img
              src={meImg}
              alt="Santino Maturo"
              draggable={false}
              className="h-18 w-18 shrink-0 rounded-full border-2 border-void-50 bg-surface pt-1 object-contain shadow-dock"
            />
            <div className="pb-0.5">
              <h2 className="text-base font-medium text-ink">Santino Maturo</h2>
              <p className="text-xs text-ink-muted">@sant1mat</p>
            </div>
          </div>

          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover"
          >
            <span>Abrir en X</span>
            <ExternalLink
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
          </a>
        </div>
      </div>

      <article className="flex flex-col gap-2.5 rounded-icon border border-surface-border bg-surface p-4">
        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Pin aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
          <span>Fijado</span>
        </div>

        <p className="text-sm leading-relaxed text-ink">
          Técnico Programador y estudiante de Sistemas. Desarrollo fullstack con
          foco en backend, explorando sistemas fuera del navegador y compartiendo
          avances de proyectos y tecnología.
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {['#TypeScript', '#Java', '#SpringBoot', '#React', '#Backend'].map(
            (tag) => (
              <span
                key={tag}
                className="rounded-md border border-surface-border bg-void-50/70 px-2 py-0.5 text-xs text-ink-muted"
              >
                {tag}
              </span>
            ),
          )}
        </div>
      </article>
    </div>
  )
}

export default XWindow
