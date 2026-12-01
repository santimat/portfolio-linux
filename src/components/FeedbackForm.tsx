import { motion } from 'framer-motion'
import { Loader2, Send } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import type { SubmitFeedbackInput } from '@/hooks/useFeedback'

const NAME_MAX = 40
const MESSAGE_MAX = 300

interface FeedbackFormProps {
  isFormOpen: boolean
  isSubmitting: boolean
  onSubmit: (input: SubmitFeedbackInput) => Promise<boolean>
  onSuccess: () => void
}

export function FeedbackForm({
  isFormOpen,
  isSubmitting,
  onSubmit,
  onSuccess,
}: FeedbackFormProps) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')

  if (!isFormOpen) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const ok = await onSubmit({ name, message, website })
    if (ok) {
      setName('')
      setMessage('')
      setWebsite('')
      onSuccess()
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
      className="flex flex-col gap-3 rounded-icon border border-surface-border bg-surface p-3.5"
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

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="feedback-name" className="font-medium text-ink">
            Nombre
          </label>
          <span className="font-mono text-[11px] tabular-nums text-ink-faint">
            {name.length}/{NAME_MAX}
          </span>
        </div>
        <input
          id="feedback-name"
          type="text"
          required
          minLength={2}
          maxLength={NAME_MAX}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tu nombre o @usuario"
          className="rounded-lg border border-surface-border bg-void-50/70 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-surface-border-hover focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="feedback-message" className="font-medium text-ink">
            Comentario
          </label>
          <span className="font-mono text-[11px] tabular-nums text-ink-faint">
            {message.length}/{MESSAGE_MAX}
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
          placeholder="¿Qué te pareció el portfolio?"
          className="resize-none rounded-lg border border-surface-border bg-void-50/70 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-surface-border-hover focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border-hover bg-accent/80 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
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
          <span>{isSubmitting ? 'Enviando...' : 'Publicar'}</span>
        </button>
      </div>
    </motion.form>
  )
}

export default FeedbackForm
