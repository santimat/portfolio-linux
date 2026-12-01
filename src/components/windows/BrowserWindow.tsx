import { ExternalLink, Globe, RotateCw } from 'lucide-react'
import { useState } from 'react'

interface BrowserWindowProps {
  url: string
  title: string
}

export function BrowserWindow({ url, title }: BrowserWindowProps) {
  const [reloadKey, setReloadKey] = useState(0)

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center gap-2 rounded-icon border border-surface-border bg-surface px-2.5 py-1.5">
        <button
          type="button"
          onClick={() => setReloadKey((prev) => prev + 1)}
          aria-label="Recargar página"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <RotateCw aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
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
          aria-label={`Abrir ${title} en una pestaña nueva`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <ExternalLink
            aria-hidden="true"
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
        </a>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-icon border border-surface-border bg-void-50/40">
        <iframe
          key={reloadKey}
          src={url}
          title={title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="absolute inset-0 h-full w-full border-0 bg-white"
        />
      </div>
    </div>
  )
}

export default BrowserWindow
