import { FolderOpen, LayoutGrid, List } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export type FolderView = 'grid' | 'list'

interface FolderBarProps {
  path: string
  count: number
  singular: string
  plural: string
  view?: FolderView
  onViewChange?: (view: FolderView) => void
}

// Barra superior de las ventanas tipo carpeta: ruta, cantidad y vista
export function FolderBar({
  path,
  count,
  singular,
  plural,
  view,
  onViewChange,
}: FolderBarProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center justify-between gap-2 rounded-icon border border-surface-border bg-surface py-1.5 pl-3 pr-1.5 text-xs text-ink-muted">
      <div className="flex min-w-0 items-center gap-2 font-mono">
        <FolderOpen
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0"
          strokeWidth={2}
        />
        <span className="truncate">{path}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span>
          {count} {count === 1 ? singular : plural}
        </span>

        {view && onViewChange && (
          <div
            role="radiogroup"
            aria-label={t('folderBar.viewAria')}
            className="flex items-center rounded-md border border-surface-border bg-void-50/60 p-0.5"
          >
            {(
              [
                { id: 'grid', label: t('folderBar.gridView'), icon: LayoutGrid },
                { id: 'list', label: t('folderBar.listView'), icon: List },
              ] as const
            ).map((option) => {
              const Icon = option.icon
              const isActive = view === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-label={option.label}
                  title={option.label}
                  onClick={() => onViewChange(option.id)}
                  className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                    isActive
                      ? 'bg-surface-active text-ink'
                      : 'text-ink-faint hover:text-ink'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default FolderBar
