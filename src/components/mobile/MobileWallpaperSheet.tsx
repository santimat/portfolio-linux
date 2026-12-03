import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { WallpaperThumbnail } from '@/components/wallpapers/WallpaperThumbnail'
import { useTheme } from '@/hooks/useTheme'
import { transition } from '@/utils/motion'

interface MobileWallpaperSheetProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileWallpaperSheet({
  isOpen,
  onClose,
}: MobileWallpaperSheetProps) {
  const {
    accentId,
    presets,
    wallpaperId,
    wallpapers,
    setAccent,
    setWallpaper,
  } = useTheme()

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          {/* Área superior transparente para previsualizar el wallpaper en vivo */}
          <button
            type="button"
            aria-label="Cerrar selector de fondos"
            onClick={onClose}
            className="flex-1 cursor-default bg-transparent"
          />

          {/* Bottom sheet estilo iOS */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-wallpaper-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={transition.slow}
            className="mx-auto w-full max-w-md rounded-t-[28px] border-t border-surface-border bg-void/80 bg-glass-panel px-4 pb-5 pt-2.5 text-ink shadow-window backdrop-blur-glass"
          >
            {/* Grabber iOS */}
            <div className="mb-3 flex justify-center">
              <span
                aria-hidden="true"
                className="h-1 w-10 rounded-full bg-ink/30"
              />
            </div>

            <div className="mb-3.5 flex items-center justify-between px-0.5">
              <div>
                <h2
                  id="mobile-wallpaper-title"
                  className="text-sm font-semibold tracking-tight text-ink"
                >
                  Fondo de pantalla
                </h2>
                <p className="text-[11px] text-ink-muted">
                  Tocá un patrón para verlo en vivo
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-surface-border bg-surface px-3.5 py-1 text-xs font-semibold text-ink transition-colors active:bg-surface-active"
              >
                Listo
              </button>
            </div>

            {/* Grid de 6 wallpapers */}
            <div
              role="radiogroup"
              aria-label="Seleccionar fondo de pantalla"
              className="grid grid-cols-3 gap-2"
            >
              {wallpapers.map((wp) => {
                const isSelected = wp.id === wallpaperId

                return (
                  <motion.button
                    key={wp.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setWallpaper(wp.id)}
                    className={`relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-1.5 text-left transition-colors ${
                      isSelected
                        ? 'border-surface-border-hover bg-surface-active shadow-glass-inset'
                        : 'border-surface-border/70 bg-void-50/45 active:bg-surface-hover'
                    }`}
                  >
                    <div className="relative w-full">
                      <WallpaperThumbnail id={wp.id} className="h-12" />
                      {isSelected && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white shadow-accent-glow">
                          <Check
                            aria-hidden="true"
                            className="h-2.5 w-2.5"
                            strokeWidth={3}
                          />
                        </span>
                      )}
                    </div>
                    <span
                      className={`truncate px-0.5 text-[11px] leading-tight ${
                        isSelected ? 'font-medium text-ink' : 'text-ink-muted'
                      }`}
                    >
                      {wp.name}
                    </span>
                  </motion.button>
                )
              })}
            </div>

            {/* Fila rápida de color base para combinar con los patrones */}
            {wallpaperId !== 'spiderman' && (
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-surface-border pt-3">
                <span className="text-[11px] font-medium text-ink-muted">
                  Color base
                </span>
                <div
                  role="radiogroup"
                  aria-label="Seleccionar color base"
                  className="flex items-center gap-2"
                >
                  {presets.map((preset) => {
                    const isSelected = preset.id === accentId
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={preset.name}
                        onClick={() => setAccent(preset.id)}
                        style={{ backgroundColor: preset.accent }}
                        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-transform active:scale-90 ${
                          isSelected
                            ? 'scale-110 border-white/80 shadow-accent-glow'
                            : 'border-white/25'
                        }`}
                      >
                        {isSelected && (
                          <Check
                            aria-hidden="true"
                            className="h-3 w-3 text-white"
                            strokeWidth={3}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  )
}

export default MobileWallpaperSheet
