import { memo, useEffect, useRef } from 'react'
import { useTheme } from '@/hooks/useTheme'

export type AsciiVariant = 'waves' | 'matrix'

interface AsciiBackgroundProps {
  variant?: AsciiVariant
  paused?: boolean
}

const WAVES_CHARS = ' .,:;-~=+*!()}{[]?/|czouvpU2#&@'
const MATRIX_CHARS = ' .:-+=/\\|01<>[]░▒▓'
const CELL_WIDTH = 11
const CELL_HEIGHT = 16
const REVEAL_RADIUS = 115
const TRAIL_LIFETIME_MS = 950
const MAX_TRAIL_POINTS = 18

interface TrailPoint {
  x: number
  y: number
  createdAt: number
}

function sampleWavesField(col: number, row: number): number {
  const x = col * 0.065
  const y = row * 0.11

  const wave1 = Math.sin(x * 1.1 + Math.cos(y * 0.9) * 1.6)
  const wave2 = Math.cos(y * 1.3 - Math.sin(x * 0.8) * 1.4)
  const wave3 = Math.sin((x + y) * 0.65)
  const ridge = Math.cos((x * 0.45 - y * 0.75) * 1.5)

  const combined = (wave1 + wave2 + wave3 * 0.7 + ridge * 0.6) / 3.3
  return Math.min(1, Math.max(0, (combined + 1) * 0.5))
}

function sampleMatrixField(col: number, row: number): number {
  const colHash = Math.sin(col * 12.9898) * 43758.5453
  const colPhase = (colHash - Math.floor(colHash)) * Math.PI * 2
  const stream = Math.sin(row * 0.22 + colPhase)
  const diagonal = Math.cos((col - row * 1.4) * 0.18)
  const gridPulse = (col % 6 === 0 || row % 5 === 0) ? 0.25 : 0

  const combined = (stream * 0.55 + diagonal * 0.45 + 1) * 0.5 + gridPulse
  return Math.min(1, Math.max(0, combined))
}

export const AsciiBackground = memo(function AsciiBackground({
  variant = 'waves',
  paused = false,
}: AsciiBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const { currentAccent, resolvedTheme } = useTheme()

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const offscreen = document.createElement('canvas')
    const offCtx = offscreen.getContext('2d')
    if (!offCtx) return

    let width = 0
    let height = 0
    let dpr = 1
    let rafId: number | null = null
    let pointer: { x: number; y: number } | null = null
    const trail: TrailPoint[] = []

    const isLight = resolvedTheme === 'light'
    const veilColor = isLight
      ? 'rgba(244, 242, 238, 0.92)'
      : 'rgba(8, 9, 11, 0.9)'

    const chars = variant === 'matrix' ? MATRIX_CHARS : WAVES_CHARS
    const sampler = variant === 'matrix' ? sampleMatrixField : sampleWavesField

    const renderAsciiBuffer = () => {
      offscreen.width = Math.ceil(width * dpr)
      offscreen.height = Math.ceil(height * dpr)

      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      offCtx.clearRect(0, 0, width, height)

      offCtx.fillStyle = veilColor
      offCtx.fillRect(0, 0, width, height)

      offCtx.font =
        '500 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
      offCtx.textBaseline = 'top'

      const cols = Math.ceil(width / CELL_WIDTH)
      const rows = Math.ceil(height / CELL_HEIGHT)

      for (let row = 0; row < rows; row++) {
        const py = row * CELL_HEIGHT
        for (let col = 0; col < cols; col++) {
          const density = sampler(col, row)
          const charIndex = Math.min(
            chars.length - 1,
            Math.floor(density * chars.length),
          )
          const char = chars[charIndex]
          if (char === ' ') continue

          const alpha = isLight
            ? 0.14 + density * 0.34
            : 0.18 + density * 0.44

          if (density > 0.62) {
            offCtx.fillStyle = isLight
              ? `rgba(${currentAccent.rgb}, ${Math.min(0.65, alpha + 0.12)})`
              : `rgba(${currentAccent.rgb}, ${Math.min(0.82, alpha + 0.22)})`
          } else {
            offCtx.fillStyle = isLight
              ? `rgba(23, 24, 28, ${alpha * 0.72})`
              : `rgba(225, 222, 215, ${alpha * 0.62})`
          }

          offCtx.fillText(char, col * CELL_WIDTH, py)
        }
      }
    }

    const drawFrame = (now: number) => {
      rafId = null

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(offscreen, 0, 0, width, height)

      while (trail.length > 0 && now - trail[0].createdAt > TRAIL_LIFETIME_MS) {
        trail.shift()
      }

      if (pointer || trail.length > 0) {
        ctx.globalCompositeOperation = 'destination-out'

        for (const point of trail) {
          const age = now - point.createdAt
          const life = Math.max(0, 1 - age / TRAIL_LIFETIME_MS)
          const radius = REVEAL_RADIUS * (0.55 + life * 0.45)
          const strength = life * life * 0.85

          const grad = ctx.createRadialGradient(
            point.x,
            point.y,
            0,
            point.x,
            point.y,
            radius,
          )
          grad.addColorStop(0, `rgba(0, 0, 0, ${strength})`)
          grad.addColorStop(0.55, `rgba(0, 0, 0, ${strength * 0.55})`)
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
          ctx.fill()
        }

        if (pointer) {
          const grad = ctx.createRadialGradient(
            pointer.x,
            pointer.y,
            0,
            pointer.x,
            pointer.y,
            REVEAL_RADIUS,
          )
          grad.addColorStop(0, 'rgba(0, 0, 0, 0.96)')
          grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.65)')
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(pointer.x, pointer.y, REVEAL_RADIUS, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.globalCompositeOperation = 'source-over'
      }

      if (trail.length > 0) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const requestDraw = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width || window.innerWidth
      height = rect.height || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.ceil(width * dpr)
      canvas.height = Math.ceil(height * dpr)

      renderAsciiBuffer()
      requestDraw()
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (pausedRef.current) return
      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const now = performance.now()

      pointer = { x, y }

      const last = trail[trail.length - 1]
      if (!last || Math.hypot(x - last.x, y - last.y) >= 18) {
        trail.push({ x, y, createdAt: now })
        if (trail.length > MAX_TRAIL_POINTS) {
          trail.shift()
        }
      }

      requestDraw()
    }

    const handleMouseLeave = () => {
      pointer = null
      requestDraw()
    }

    resize()

    // En pantallas táctiles sin puntero fino no hace falta rastrear el rastro del mouse
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches
    window.addEventListener('resize', resize)
    if (hasFinePointer) {
      window.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseleave', handleMouseLeave)
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
      }
      offscreen.width = 0
      offscreen.height = 0
      window.removeEventListener('resize', resize)
      if (hasFinePointer) {
        window.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseleave', handleMouseLeave)
      }
    }
  }, [currentAccent.rgb, resolvedTheme, variant])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full blur-[0.75px]"
    />
  )
})

export default AsciiBackground
