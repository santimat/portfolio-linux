import { ExternalLink, Globe, Loader2, RotateCw, ShieldAlert } from 'lucide-react'
import { useEffect, useState } from 'react'

interface BrowserWindowProps {
  url: string
  title: string
}

// Si el sitio no terminó de cargar en este tiempo, probablemente bloquea
// mostrarse dentro de un iframe (o la red está lenta)
const SLOW_LOAD_MS = 9000

type LoadState = 'loading' | 'loaded' | 'slow'

export function BrowserWindow({ url, title }: BrowserWindowProps) {
  const [reloadKey, setReloadKey] = useState(0)
  const [loadState, setLoadState] = useState<LoadState>('loading')

  const reload = () => {
    setLoadState('loading')
    setReloadKey((prev) => prev + 1)
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoadState((state) => (state === 'loading' ? 'slow' : state))
    }, SLOW_LOAD_MS)
    return () => window.clearTimeout(timer)
  }, [reloadKey, url])

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center gap-2 rounded-icon border border-surface-border bg-surface px-2 py-1.5">
        <button
          type="button"
          onClick={reload}
          aria-label="Recargar página"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          {loadState === 'loading' ? (
            <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
          ) : (
            <RotateCw aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          )}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-surface-border bg-void-50/70 px-2.5 py-1 text-xs text-ink-muted">
          <Globe
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-ink-faint"
            strokeWidth={2}
          />
          <span className="truncate font-mono">{url}</span>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-surface-border px-2.5 text-xs font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="hidden @[480px]:inline">Abrir en pestaña nueva</span>
          <span className="@[480px]:hidden">Abrir</span>
        </a>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-icon border border-surface-border bg-void-50/40">
        <iframe
          key={reloadKey}
          src={url}
          title={title}
          onLoad={() => setLoadState('loaded')}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="absolute inset-0 h-full w-full border-0 bg-white"
        />

        {loadState === 'loading' && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-void-50/90 text-ink-muted backdrop-blur-sm"
          >
            <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" strokeWidth={2} />
            <p className="text-sm">Cargando {title}…</p>
          </div>
        )}

        {loadState === 'slow' && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-void-50/95 p-6 text-center backdrop-blur-sm"
          >
            <ShieldAlert aria-hidden="true" className="h-7 w-7 text-ink-faint" strokeWidth={1.8} />
            <div>
              <p className="text-sm font-medium text-ink">
                El sitio está tardando en cargar
              </p>
              <p className="mt-1 max-w-sm text-xs text-ink-muted">
                Puede que no permita mostrarse dentro de otra página. Abrilo en
                una pestaña nueva o volvé a intentar.
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                Abrir en pestaña nueva
              </a>
              <button
                type="button"
                onClick={reload}
                className="cursor-pointer rounded-lg border border-surface-border px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BrowserWindow
