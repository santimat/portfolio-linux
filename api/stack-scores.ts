import { createClient } from '@supabase/supabase-js'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const NAME_MIN = 2
const NAME_MAX = 24
const TOP_LIMIT = 10

type ScoreOrder = 'asc' | 'desc'

interface GameScoreRule {
  order: ScoreOrder
  minScore: number
  maxScore: number
}

const GAME_RULES: Record<string, GameScoreRule> = {
  'stack-game': { order: 'desc', minScore: 1, maxScore: 1000 },
  'sudoku-easy': { order: 'asc', minScore: 1, maxScore: 86400 },
  'sudoku-medium': { order: 'asc', minScore: 1, maxScore: 86400 },
  'sudoku-hard': { order: 'asc', minScore: 1, maxScore: 86400 },
}

const DEFAULT_GAME = 'stack-game'

function resolveGameId(raw: unknown): string | null {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_GAME
  if (typeof raw !== 'string') return null
  const normalized = raw.trim().toLowerCase()
  return normalized in GAME_RULES ? normalized : null
}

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
    limiter: Ratelimit.slidingWindow(20, '10 m'),
    prefix: 'portfolio:game-scores',
  })
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const supabase = getSupabaseClient()
  if (!supabase) {
    return res.status(503).json({
      error: 'Servicio de ranking no configurado en el servidor.',
    })
  }

  if (req.method === 'GET') {
    const queryGame =
      req.query?.game ??
      (req.url
        ? new URL(req.url, 'http://localhost').searchParams.get('game')
        : undefined)
    const rawGame = Array.isArray(queryGame) ? queryGame[0] : queryGame
    const game = resolveGameId(rawGame)
    if (!game) {
      return res.status(400).json({ error: 'Juego no válido.' })
    }

    const rule = GAME_RULES[game]
    const { data, error } = await supabase
      .from('stack_scores')
      .select('id, game, name, score, updated_at')
      .eq('game', game)
      .order('score', { ascending: rule.order === 'asc' })
      .order('updated_at', { ascending: true })
      .limit(TOP_LIMIT)

    if (error) {
      console.error('[api/stack-scores GET]', error)
      return res.status(500).json({
        error:
          process.env.NODE_ENV !== 'production'
            ? `Error de Supabase: ${error.message}`
            : 'No se pudo cargar el Top 10.',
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

    const game = resolveGameId(body.game)
    if (!game) {
      return res.status(400).json({ error: 'Juego no válido.' })
    }

    const rule = GAME_RULES[game]
    const rawName = typeof body.name === 'string' ? body.name.trim() : ''
    const name = rawName.replace(/\s+/g, ' ')
    const score =
      typeof body.score === 'number' && Number.isInteger(body.score)
        ? body.score
        : Number.NaN

    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return res.status(400).json({
        error: `El nombre debe tener entre ${NAME_MIN} y ${NAME_MAX} caracteres.`,
      })
    }

    if (
      !Number.isInteger(score) ||
      score < rule.minScore ||
      score > rule.maxScore
    ) {
      return res.status(400).json({
        error: 'El puntaje enviado no es válido.',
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
          error: 'Demasiados envíos seguidos. Intentá en unos minutos.',
          retryAfterSeconds,
        })
      }
    }

    // Buscamos si ya existe un récord para ese nombre en este juego (case-insensitive)
    const { data: existing, error: selectError } = await supabase
      .from('stack_scores')
      .select('id, game, name, score, updated_at')
      .eq('game', game)
      .ilike('name', name)
      .maybeSingle()

    if (selectError) {
      console.error('[api/stack-scores POST select]', selectError)
      return res.status(500).json({
        error:
          process.env.NODE_ENV !== 'production'
            ? `Error de Supabase: ${selectError.message}`
            : 'No se pudo guardar tu récord.',
      })
    }

    let savedItem = existing
    let updated = false

    const isBetterScore = existing
      ? rule.order === 'asc'
        ? score < existing.score
        : score > existing.score
      : true

    if (!existing) {
      const { data: inserted, error: insertError } = await supabase
        .from('stack_scores')
        .insert({ game, name, score })
        .select('id, game, name, score, updated_at')
        .single()

      if (insertError || !inserted) {
        console.error('[api/stack-scores POST insert]', insertError)
        return res.status(500).json({
          error:
            process.env.NODE_ENV !== 'production' && insertError
              ? `Error de Supabase: ${insertError.message}`
              : 'No se pudo guardar tu récord.',
        })
      }
      savedItem = inserted
      updated = true
    } else if (isBetterScore) {
      const { data: updatedRow, error: updateError } = await supabase
        .from('stack_scores')
        .update({
          name,
          score,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('id, game, name, score, updated_at')
        .single()

      if (updateError || !updatedRow) {
        console.error('[api/stack-scores POST update]', updateError)
        return res.status(500).json({
          error:
            process.env.NODE_ENV !== 'production' && updateError
              ? `Error de Supabase: ${updateError.message}`
              : 'No se pudo actualizar tu récord.',
        })
      }
      savedItem = updatedRow
      updated = true
    }

    const { data: topItems } = await supabase
      .from('stack_scores')
      .select('id, game, name, score, updated_at')
      .eq('game', game)
      .order('score', { ascending: rule.order === 'asc' })
      .order('updated_at', { ascending: true })
      .limit(TOP_LIMIT)

    return res.status(updated ? 201 : 200).json({
      item: savedItem,
      updated,
      items: topItems ?? [],
    })
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Método no permitido.' })
}
