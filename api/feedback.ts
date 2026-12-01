import { createClient } from '@supabase/supabase-js'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const NAME_MIN = 2
const NAME_MAX = 40
const MESSAGE_MIN = 3
const MESSAGE_MAX = 300
const MAX_FEEDBACK_ITEMS = 50

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim()
  }
  const realIp = req.headers['x-real-ip']
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim()
  }
  return 'anonymous'
}

function getSupabaseClient() {
  const rawUrl = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!rawUrl || !key) return null

  let origin: string
  try {
    origin = new URL(rawUrl).origin
  } catch {
    return null
  }

  return createClient(origin, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

function getRateLimiter() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  const redis = new Redis({ url, token })
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '10 m'),
    prefix: 'portfolio:feedback',
  })
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const supabase = getSupabaseClient()
  if (!supabase) {
    return res.status(503).json({
      error: 'Servicio de feedback no configurado en el servidor.',
    })
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('feedback')
      .select('id, name, message, created_at')
      .order('created_at', { ascending: false })
      .limit(MAX_FEEDBACK_ITEMS)

    if (error) {
      console.error('[api/feedback GET]', error)
      return res.status(500).json({
        error:
          process.env.NODE_ENV !== 'production'
            ? `Error de Supabase: ${error.message}`
            : 'No se pudieron cargar los comentarios.',
      })
    }

    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ items: data ?? [] })
  }

  if (req.method === 'POST') {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : ((req.body ?? {}) as Record<string, unknown>)

    // Honeypot anti-bots: si viene completo, respondemos OK sin guardar nada
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return res.status(201).json({
        item: {
          id: 'ignored',
          name: 'Anónimo',
          message: '',
          created_at: new Date().toISOString(),
        },
      })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return res.status(400).json({
        error: `El nombre debe tener entre ${NAME_MIN} y ${NAME_MAX} caracteres.`,
      })
    }

    if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
      return res.status(400).json({
        error: `El comentario debe tener entre ${MESSAGE_MIN} y ${MESSAGE_MAX} caracteres.`,
      })
    }

    const ratelimit = getRateLimiter()
    if (ratelimit) {
      const ip = getClientIp(req)
      const { success, reset } = await ratelimit.limit(ip)

      if (!success) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((reset - Date.now()) / 1000),
        )
        res.setHeader('Retry-After', String(retryAfterSeconds))
        return res.status(429).json({
          error:
            'Alcanzaste el límite de 3 comentarios cada 10 minutos. Intentá nuevamente más tarde.',
          retryAfterSeconds,
        })
      }
    }

    const { data, error } = await supabase
      .from('feedback')
      .insert({ name, message })
      .select('id, name, message, created_at')
      .single()

    if (error || !data) {
      console.error('[api/feedback POST]', error)
      return res.status(500).json({
        error:
          process.env.NODE_ENV !== 'production' && error
            ? `Error de Supabase: ${error.message}`
            : 'No se pudo guardar tu comentario. Intentá nuevamente.',
      })
    }

    return res.status(201).json({ item: data })
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Método no permitido.' })
}
