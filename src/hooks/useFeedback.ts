import { useCallback, useEffect, useState } from 'react'
import i18n from '@/i18n'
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
  if (!seconds || seconds <= 0) return i18n.t('feedback.retryWait.fewMinutes')
  if (seconds < 60) return i18n.t('feedback.retryWait.seconds', { count: seconds })
  const mins = Math.ceil(seconds / 60)
  return i18n.t('feedback.retryWait.minute', { count: mins })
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
        throw new Error(data.error ?? i18n.t('feedback.errors.loadFailed'))
      }

      setItems(data.items ?? [])
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : i18n.t('feedback.errors.loadFailed'),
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
          throw new Error(data.error ?? i18n.t('feedback.errors.loadFailed'))
        }
        setItems(data.items ?? [])
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return
        setLoadError(
          error instanceof Error
            ? error.message
            : i18n.t('feedback.errors.loadFailed'),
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
          message: i18n.t('feedback.errors.nameLength'),
        }
      }

      if (trimmedMessage.length < 3 || trimmedMessage.length > 300) {
        playSound('error', { emphasis: 'subtle' })
        return {
          ok: false,
          kind: 'validation',
          message: i18n.t('feedback.errors.commentLength'),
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
            message: i18n.t('feedback.errors.rateLimited', {
              wait: formatRetryWait(data.retryAfterSeconds),
            }),
          }
        }

        if (!response.ok || !data.item) {
          playSound('error')
          return {
            ok: false,
            kind: 'error',
            message: data.error ?? i18n.t('feedback.errors.submitFailed'),
          }
        }

        const createdItem = data.item
        setItems((prev) => [createdItem, ...prev])
        setLoadError(null)
        notify.success(i18n.t('feedback.toast.successTitle'), {
          description: i18n.t('feedback.toast.successDescription'),
        })
        return { ok: true }
      } catch {
        playSound('error')
        return {
          ok: false,
          kind: 'error',
          message: i18n.t('feedback.errors.networkError'),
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
