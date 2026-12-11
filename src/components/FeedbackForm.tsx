import { motion } from 'framer-motion'
import { AlertCircle, Clock, Loader2, Send } from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowVariant } from '@/components/windows/windowVariant'
import type {
  SubmitFeedbackInput,
  SubmitFeedbackResult,
} from '@/hooks/useFeedback'
import { transition } from '@/utils/motion'
import { playFeedbackTypeSound } from '@/utils/sound'

const NAME_MAX = 40
const MESSAGE_MAX = 300

const FIELD_CLASS =
  'rounded-lg border border-surface-border bg-void-50/70 px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition-colors hover:border-surface-border-hover focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-invalid:border-state-danger/60'

interface FeedbackFormProps {
  isFormOpen: boolean
  isSubmitting: boolean
  onSubmit: (input: SubmitFeedbackInput) => Promise<SubmitFeedbackResult>
  onSuccess: () => void
}

type FormStatus = Extract<SubmitFeedbackResult, { ok: false }> | null

export function FeedbackForm({
  isFormOpen,
  isSubmitting,
  onSubmit,
  onSuccess,
}: FeedbackFormProps) {
  const { t } = useTranslation()
  const isMobile = useWindowVariant() === 'mobile'
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<FormStatus>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  // Al abrir el formulario, el foco va directo al primer campo
  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  if (!isFormOpen) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(null)
    const result = await onSubmit({ name, message, website })
    if (result.ok) {
      setName('')
      setMessage('')
      setWebsite('')
      onSuccess()
      return
    }
    setStatus(result)
  }

  const nameCount = name.length
  const messageCount = message.length
  const isValidationError = status?.kind === 'validation'

  return (
    <motion.form
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition.fast}
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
      aria-busy={isSubmitting}
      className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-4"
    >
      {/* Honeypot invisible anti-bots */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        aria-hidden="true"
        className="hidden"
      />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="feedback-name" className="font-medium text-ink">
            {t('feedback.nameLabel')}
          </label>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              nameCount >= NAME_MAX ? 'text-state-warning' : 'text-ink-faint'
            }`}
          >
            {nameCount}/{NAME_MAX}
          </span>
        </div>
        <input
          ref={nameRef}
          id="feedback-name"
          type="text"
          required
          minLength={2}
          maxLength={NAME_MAX}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onInput={playFeedbackTypeSound}
          placeholder={t('feedback.namePlaceholder')}
          aria-invalid={isValidationError && name.trim().length < 2}
          className={`${FIELD_CLASS} ${isMobile ? 'min-h-11 text-base' : ''}`}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="feedback-message" className="font-medium text-ink">
            {t('feedback.commentLabel')}
          </label>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              messageCount >= MESSAGE_MAX ? 'text-state-warning' : 'text-ink-faint'
            }`}
          >
            {messageCount}/{MESSAGE_MAX}
          </span>
        </div>
        <textarea
          id="feedback-message"
          required
          minLength={3}
          maxLength={MESSAGE_MAX}
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onInput={playFeedbackTypeSound}
          placeholder={t('feedback.commentPlaceholder')}
          aria-invalid={isValidationError && message.trim().length < 3}
          className={`resize-none ${FIELD_CLASS} ${isMobile ? 'text-base' : ''}`}
        />
      </div>

      {status && (
        <div
          role="alert"
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
            status.kind === 'rate-limit'
              ? 'border-state-warning/30 bg-state-warning/10 text-ink'
              : 'border-state-danger/30 bg-state-danger/10 text-ink'
          }`}
        >
          {status.kind === 'rate-limit' ? (
            <Clock
              aria-hidden="true"
              className="mt-px h-3.5 w-3.5 shrink-0 text-state-warning"
              strokeWidth={2}
            />
          ) : (
            <AlertCircle
              aria-hidden="true"
              className="mt-px h-3.5 w-3.5 shrink-0 text-state-danger"
              strokeWidth={2}
            />
          )}
          <span>
            {status.kind === 'rate-limit' && (
              <strong className="font-medium">
                {t('feedback.rateLimitPrefix')}
              </strong>
            )}
            {status.message}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-ink-faint">
          {t('feedback.helperText')}
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-accent font-medium text-white transition-colors hover:bg-accent-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${
            isMobile ? 'min-h-11 px-4 text-sm' : 'px-3.5 py-1.5 text-xs'
          }`}
        >
          {isSubmitting ? (
            <Loader2
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin"
              strokeWidth={2}
            />
          ) : (
            <Send aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          )}
          <span>{isSubmitting ? t('feedback.submitting') : t('feedback.submit')}</span>
        </button>
      </div>
    </motion.form>
  )
}

export default FeedbackForm
