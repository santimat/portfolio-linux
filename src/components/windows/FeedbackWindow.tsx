import { AlertCircle, MessageSquare, MessageSquarePlus, RefreshCw, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FeedbackCard } from '@/components/FeedbackCard'
import { FeedbackForm } from '@/components/FeedbackForm'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { useFeedback } from '@/hooks/useFeedback'

export function FeedbackWindow() {
  const { t } = useTranslation()
  const isMobile = useWindowVariant() === 'mobile'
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
          <h2 className="text-base font-medium text-ink">
            {t('feedback.heading')}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t('feedback.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFormOpen((prev) => !prev)}
          aria-expanded={isFormOpen}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            isMobile ? 'min-h-11 px-4 text-sm' : 'px-3 py-1.5 text-xs'
          }`}
        >
          {isFormOpen ? (
            <>
              <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{t('common.cancel')}</span>
            </>
          ) : (
            <>
              <MessageSquarePlus
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2}
              />
              <span>{t('feedback.addButton')}</span>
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
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-icon border border-state-danger/30 bg-surface p-4 text-xs text-ink-muted"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-state-danger"
              strokeWidth={2}
            />
            <p className="leading-relaxed">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              void fetchFeedback()
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-surface-active font-medium text-ink transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isMobile ? 'min-h-11 px-4 text-sm' : 'px-3 py-1.5'
            }`}
          >
            <RefreshCw
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2}
            />
            <span>{t('common.retry')}</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-icon border border-dashed border-surface-border bg-surface/50 p-8 text-center">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-void-50/70 text-ink-muted"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="text-sm font-medium text-ink">
            {t('feedback.emptyTitle')}
          </p>
          <p className="max-w-xs text-xs text-ink-muted">
            {t('feedback.emptyDescription')}
          </p>
          {!isFormOpen && (
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className={`mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent font-medium text-white shadow-accent-glow transition-colors hover:bg-accent-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isMobile ? 'min-h-11 px-4 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              <MessageSquarePlus
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2}
              />
              <span>{t('feedback.writeComment')}</span>
            </button>
          )}
        </div>
      ) : (
        <ul aria-label={t('feedback.listAria', { count: items.length })} className="flex flex-col gap-2.5">
          {items.map((item) => (
            <FeedbackCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  )
}

export default FeedbackWindow
