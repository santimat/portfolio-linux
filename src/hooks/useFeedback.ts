import { useCallback, useEffect, useState } from 'react'
import { notify } from '@/utils/notify'
import { playSound } from '@/utils/sound'

export interface FeedbackEntry {
  id: string
  name: string
  message: string
  created_at: string
}

export type SubmitFeedbackResult =
  | { ok: true }
  | { ok: false; kind: 'validation' | 'rate-limit' | 'error'; message: string }

export interface SubmitFeedbackInput {
  name: string
  message: string
  website?: string
}

function formatRetryWait(seconds?: number): string {
  if (!seconds || seconds <= 0) return 'unos minutos'
  if (seconds < 60) return `${seconds}s`
  const mins = Math.ceil(seconds / 60)
  return `${mins} ${mins === 1 ? 'minuto' : 'minutos'}`
}

export function useFeedback() {
  const [items, setItems] = useState<FeedbackEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const fetchFeedback = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const response = await fetch('/api/feedback')
      const data = (await response.json()) as {
        items?: FeedbackEntry[]
        error?: string
      }

      if (!response.ok) {
        throw new Error(data.error ?? 'No se pudieron cargar los comentarios.')
      }

      setItems(data.items ?? [])
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar los comentarios.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetch('/api/feedback', { signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as {
          items?: FeedbackEntry[]
          error?: string
        }
        if (!response.ok) {
          throw new Error(data.error ?? 'No se pudieron cargar los comentarios.')
        }
        setItems(data.items ?? [])
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return
        setLoadError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los comentarios.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const submitFeedback = useCallback(
    async ({
      name,
      message,
      website,
    }: SubmitFeedbackInput): Promise<SubmitFeedbackResult> => {
      const trimmedName = name.trim()
      const trimmedMessage = message.trim()

      if (trimmedName.length < 2 || trimmedName.length > 40) {
        playSound('error', { emphasis: 'subtle' })
        return {
          ok: false,
          kind: 'validation',
          message: 'El nombre debe tener entre 2 y 40 caracteres.',
        }
      }

      if (trimmedMessage.length < 3 || trimmedMessage.length > 300) {
        playSound('error', { emphasis: 'subtle' })
        return {
          ok: false,
          kind: 'validation',
          message: 'El comentario debe tener entre 3 y 300 caracteres.',
        }
      }

      setIsSubmitting(true)
      try {
        const response = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            message: trimmedMessage,
            website: website ?? '',
          }),
        })

        const data = (await response.json()) as {
          item?: FeedbackEntry
          error?: string
          retryAfterSeconds?: number
        }

        if (response.status === 429) {
          playSound('warning')
          return {
            ok: false,
            kind: 'rate-limit',
            message: `Podés dejar hasta 3 comentarios cada 10 minutos. Probá de nuevo en ${formatRetryWait(data.retryAfterSeconds)}.`,
          }
        }

        if (!response.ok || !data.item) {
          playSound('error')
          return {
            ok: false,
            kind: 'error',
            message: data.error ?? 'No se pudo enviar. Intentá nuevamente en unos instantes.',
          }
        }

        const createdItem = data.item
        setItems((prev) => [createdItem, ...prev])
        setLoadError(null)
        notify.success('¡Gracias por tu feedback!', {
          description: 'Tu comentario ya se publicó en el muro.',
        })
        return { ok: true }
      } catch {
        playSound('error')
        return {
          ok: false,
          kind: 'error',
          message: 'No se pudo conectar con el servidor. Revisá tu conexión.',
        }
      } finally {
        setIsSubmitting(false)
      }
    },
    [],
  )

  return {
    items,
    isLoading,
    isSubmitting,
    loadError,
    fetchFeedback,
    submitFeedback,
  }
}
