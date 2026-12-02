import { MessageSquarePlus, RefreshCw, X } from 'lucide-react'
import { useState } from 'react'
import { FeedbackCard } from '@/components/FeedbackCard'
import { FeedbackForm } from '@/components/FeedbackForm'
import { useFeedback } from '@/hooks/useFeedback'

export function FeedbackWindow() {
  const {
    items,
    isLoading,
    isSubmitting,
    loadError,
    fetchFeedback,
    submitFeedback,
  } = useFeedback()

  const [isFormOpen, setIsFormOpen] = useState(false)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-medium text-ink">Feedback</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Dejá un comentario, sugerencia o saludo sobre el portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFormOpen((prev) => !prev)}
          aria-expanded={isFormOpen}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {isFormOpen ? (
            <>
              <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Cancelar</span>
            </>
          ) : (
            <>
              <MessageSquarePlus
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2}
              />
              <span>Agregar feedback</span>
            </>
          )}
        </button>
      </div>

      {isFormOpen && (
        <FeedbackForm
          isFormOpen={isFormOpen}
          isSubmitting={isSubmitting}
          onSubmit={submitFeedback}
          onSuccess={() => setIsFormOpen(false)}
        />
      )}

      {isLoading ? (
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-icon border border-surface-border bg-surface"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-start gap-2.5 rounded-icon border border-surface-border bg-surface p-4 text-xs text-ink-muted">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => {
              void fetchFeedback()
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active px-3 py-1.5 font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RefreshCw
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
            <span>Reintentar</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-icon border border-dashed border-surface-border bg-surface/50 p-8 text-center">
          <p className="text-sm font-medium text-ink">
            Todavía no hay comentarios
          </p>
          <p className="max-w-xs text-xs text-ink-muted">
            Sé el primero en dejar tu feedback usando el botón de arriba.
          </p>
        </div>
      ) : (
        <ul aria-label={`${items.length} comentarios`} className="flex flex-col gap-2.5">
          {items.map((item) => (
            <FeedbackCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  )
}

export default FeedbackWindow
