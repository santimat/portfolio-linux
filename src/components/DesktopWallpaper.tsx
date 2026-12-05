import { lazy, memo, Suspense } from 'react'
import { AsciiBackground } from '@/components/AsciiBackground'
import { useTheme } from '@/hooks/useTheme'

const SpidermanWallpaper = lazy(
  () => import('@/components/wallpapers/SpidermanWallpaper'),
)

interface DesktopWallpaperProps {
  paused?: boolean
}

export const DesktopWallpaper = memo(function DesktopWallpaper({
  paused = false,
}: DesktopWallpaperProps) {
  const { wallpaperId, wallpaperTone } = useTheme()

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        paused ? 'desktop-waves-paused' : ''
      }`}
    >
      {/* Olas base animadas (presentes en los modos de gradiente/ASCII/geométricos) */}
      {wallpaperTone === 'pattern' && (
        <>
          <div className="desktop-wave-1 absolute -left-[18%] -top-[20%] h-[85%] w-[85%] blur-2xl md:blur-3xl" />
          <div className="desktop-wave-2 absolute -bottom-[22%] -right-[16%] h-[82%] w-[82%] blur-2xl md:blur-3xl" />
          <div className="desktop-wave-3 absolute left-[28%] top-[6%] h-[68%] w-[68%] blur-2xl md:blur-3xl" />
        </>
      )}

      {wallpaperId === 'ascii-waves' && (
        <AsciiBackground variant="waves" paused={paused} />
      )}
      {wallpaperId === 'ascii-matrix' && (
        <AsciiBackground variant="matrix" paused={paused} />
      )}

      {wallpaperId === 'dot-grid' && (
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(color-mix(in srgb, var(--color-ink) 26%, transparent) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage:
              'radial-gradient(ellipse 85% 85% at 50% 50%, black 45%, transparent 100%)',
          }}
        />
      )}

      {wallpaperId === 'mesh-rings' && (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full opacity-55"
          >
            <g
              fill="none"
              stroke="var(--color-accent)"
              strokeOpacity="0.4"
              strokeWidth="1"
            >
              <circle cx="600" cy="400" r="140" />
              <circle cx="600" cy="400" r="240" />
              <circle cx="600" cy="400" r="350" />
              <circle cx="600" cy="400" r="470" />
              <circle cx="600" cy="400" r="600" />
            </g>
            <g
              fill="none"
              stroke="var(--color-ink)"
              strokeOpacity="0.1"
              strokeWidth="1"
            >
              <line x1="0" y1="800" x2="1200" y2="0" />
              <line x1="0" y1="0" x2="1200" y2="800" />
              <line x1="600" y1="0" x2="600" y2="800" />
              <line x1="0" y1="400" x2="1200" y2="400" />
            </g>
          </svg>
        </div>
      )}

      {wallpaperId === 'spiderman' && (
        <Suspense fallback={null}>
          <SpidermanWallpaper />
        </Suspense>
      )}
    </div>
  )
})

export default DesktopWallpaper
