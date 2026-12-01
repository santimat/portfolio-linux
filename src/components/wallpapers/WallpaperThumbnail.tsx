import { memo } from 'react'
import type { WallpaperId } from '@/hooks/useTheme'

interface WallpaperThumbnailProps {
  id: WallpaperId
  className?: string
}

export const WallpaperThumbnail = memo(function WallpaperThumbnail({
  id,
  className = 'h-14',
}: WallpaperThumbnailProps) {
  switch (id) {
    case 'ascii-waves':
      return (
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-md bg-void font-mono text-[8px] leading-[9px] tracking-widest text-ink-muted/70 ${className}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(circle at 25% 30%, var(--color-accent), transparent 65%)',
            }}
          />
          <pre className="relative select-none opacity-80">
            {`..::--==+*#&\n::--==+*#&@*\n--==+*#&@*+=\n..::--==+*#&`}
          </pre>
        </div>
      )

    case 'ascii-matrix':
      return (
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-md bg-void font-mono text-[8px] leading-[9px] tracking-widest text-ink-muted/75 ${className}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-50"
            style={{
              background:
                'radial-gradient(circle at 75% 70%, var(--color-accent), transparent 65%)',
            }}
          />
          <pre className="relative select-none">
            {`01 /| ░▒▓ 10\n10 \\| ▒▓░ 01\n<> [] ▓░▒ /\\\n01 |\\ ░▒▓ 10`}
          </pre>
        </div>
      )

    case 'aurora':
      return (
        <div
          className={`w-full rounded-md ${className}`}
          style={{
            background:
              'radial-gradient(circle at 22% 28%, var(--color-accent), transparent 62%), radial-gradient(circle at 80% 78%, var(--color-accent-dim), transparent 60%), var(--color-void)',
          }}
        />
      )

    case 'dot-grid':
      return (
        <div
          className={`w-full rounded-md bg-void ${className}`}
          style={{
            backgroundImage:
              'radial-gradient(color-mix(in srgb, var(--color-ink) 45%, transparent) 1px, transparent 1px), radial-gradient(circle at 70% 30%, color-mix(in srgb, var(--color-accent) 55%, transparent), transparent 70%)',
            backgroundSize: '8px 8px, 100% 100%',
          }}
        />
      )

    case 'mesh-rings':
      return (
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-md bg-void ${className}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-50"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, var(--color-accent), transparent 72%)',
            }}
          />
          <svg viewBox="0 0 120 64" className="relative h-full w-full">
            <g
              fill="none"
              stroke="var(--color-ink)"
              strokeOpacity="0.45"
              strokeWidth="1"
            >
              <circle cx="60" cy="32" r="10" />
              <circle cx="60" cy="32" r="20" />
              <circle cx="60" cy="32" r="32" />
            </g>
          </svg>
        </div>
      )

    case 'spiderman':
      return (
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-md bg-[#0b0c0e] ${className}`}
        >
          <svg viewBox="0 0 120 64" className="h-full w-full">
            <path
              d="M22 30 C32 28, 44 34, 52 43 C40 44, 28 39, 22 30 Z"
              fill="#d6d8dc"
              fillOpacity="0.85"
            />
            <path
              d="M98 30 C88 28, 76 34, 68 43 C80 44, 92 39, 98 30 Z"
              fill="#d6d8dc"
              fillOpacity="0.85"
            />
          </svg>
        </div>
      )
  }
})

export default WallpaperThumbnail
