import { ArrowRight, User } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface PlayerNamePromptProps {
  onSubmit: (name: string) => boolean
}

export function PlayerNamePrompt({ onSubmit }: PlayerNamePromptProps) {
  const { t } = useTranslation()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = value.trim()
    if (trimmed.length < 2) {
      setError(t('games.playerPrompt.errors.minLength'))
      return
    }
    if (trimmed.length > 24) {
      setError(t('games.playerPrompt.errors.maxLength'))
      return
    }

    const ok = onSubmit(trimmed)
    if (!ok) {
      setError(t('games.playerPrompt.errors.invalid'))
    }
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-void/55 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        onPointerDown={(event) => event.stopPropagation()}
        className="flex w-full max-w-xs flex-col gap-3.5 rounded-2xl border border-surface-border bg-void-50/95 p-5 shadow-window backdrop-blur-glass"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface text-accent">
            <User aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t('games.playerPrompt.title')}
            </h2>
            <p className="text-[11px] text-ink-muted">
              {t('games.playerPrompt.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <input
            type="text"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError(null)
            }}
            placeholder={t('games.playerPrompt.placeholder')}
            maxLength={24}
            autoFocus
            autoComplete="nickname"
            className="w-full rounded-lg border border-surface-border bg-void/70 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
          />
          {error && <p className="text-[11px] text-state-danger">{error}</p>}
        </div>

        <button
          type="submit"
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-surface-border-hover bg-accent px-4 py-2 text-xs font-semibold text-white shadow-accent-glow transition-transform hover:brightness-110 active:scale-[0.98]"
        >
          <span>{t('games.playerPrompt.submit')}</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      </form>
    </div>
  )
}

export default PlayerNamePrompt
