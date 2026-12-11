import {
  AnimatePresence,
  motion,
  type PanInfo,
  useDragControls,
} from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { WallpaperThumbnail } from '@/components/wallpapers/WallpaperThumbnail'
import { useTheme } from '@/hooks/useTheme'
import { transition } from '@/utils/motion'

const DISMISS_OFFSET_Y = 85
const DISMISS_VELOCITY_Y = 400

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface MobileWallpaperSheetProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileWallpaperSheet({
  isOpen,
  onClose,
}: MobileWallpaperSheetProps) {
  const { t } = useTranslation()
  const {
    accentId,
    presets,
    wallpaperId,
    wallpaperTone,
    wallpapers,
    setAccent,
    setWallpaper,
  } = useTheme()

  const sheetRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const wasOpenRef = useRef(false)
  const dragControls = useDragControls()

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true
      const active = document.activeElement
      triggerRef.current =
        active instanceof HTMLElement && active !== document.body
          ? active
          : null

      const frame = requestAnimationFrame(() => {
        const sheet = sheetRef.current
        if (!sheet) return
        const selectedRadio = sheet.querySelector<HTMLElement>(
          '[role="radio"][aria-checked="true"]',
        )
        ;(selectedRadio ?? sheet).focus()
      })

      return () => cancelAnimationFrame(frame)
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false
      const target =
        triggerRef.current && triggerRef.current.isConnected
          ? triggerRef.current
          : document.querySelector<HTMLElement>(
              'button[data-wallpaper-trigger="true"]',
            )
      triggerRef.current = null
      requestAnimationFrame(() => target?.focus())
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return
      const sheet = sheetRef.current
      if (!sheet) return

      const focusables = Array.from(
        sheet.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      )
      if (focusables.length === 0) {
        event.preventDefault()
        sheet.focus()
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !sheet.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !sheet.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (
      info.offset.y > DISMISS_OFFSET_Y ||
      info.velocity.y > DISMISS_VELOCITY_Y
    ) {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          {/* Área superior transparente para previsualizar el wallpaper en vivo */}
          <button
            type="button"
            tabIndex={-1}
            aria-label={t('mobile.wallpaperSheet.closeBackdropAria')}
            onClick={onClose}
            className="flex-1 cursor-default bg-transparent"
          />

          {/* Bottom sheet estilo iOS con drag-to-dismiss */}
          <motion.section
            ref={sheetRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-wallpaper-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={transition.slow}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.7 }}
            dragTransition={{ bounceStiffness: 420, bounceDamping: 36 }}
            onDragEnd={handleDragEnd}
            className="mx-auto w-full max-w-md rounded-t-[28px] border-t border-surface-border bg-void/90 bg-glass-panel px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] text-ink shadow-window backdrop-blur-glass focus:outline-none"
          >
            {/* Grabber iOS funcional para arrastrar hacia abajo */}
            <div
              aria-hidden="true"
              onPointerDown={(event) => dragControls.start(event)}
              className="flex cursor-grab touch-none justify-center py-3 active:cursor-grabbing"
            >
              <span className="h-1.5 w-11 rounded-full bg-ink/35" />
            </div>

            <div className="mb-3.5 flex items-center justify-between gap-2 px-0.5">
              <div>
                <h2
                  id="mobile-wallpaper-title"
                  className="text-[15px] font-semibold tracking-tight text-ink"
                >
                  {t('mobile.wallpaperSheet.heading')}
                </h2>
                <p className="text-xs text-ink-muted">
                  {t('mobile.wallpaperSheet.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 cursor-pointer rounded-full border border-surface-border bg-surface px-4 text-xs font-semibold text-ink transition-colors active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {t('common.done')}
              </button>
            </div>

            {/* Grid de 6 wallpapers con miniaturas altas */}
            <div
              role="radiogroup"
              aria-label={t('appearance.wallpaperAria')}
              className="grid grid-cols-3 gap-2.5"
            >
              {wallpapers.map((wp) => {
                const isSelected = wp.id === wallpaperId
                const wallpaperName = t(`appearance.wallpapers.${wp.id}`, {
                  defaultValue: wp.name,
                })

                return (
                  <motion.button
                    key={wp.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setWallpaper(wp.id)}
                    className={`relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isSelected
                        ? 'border-surface-border-hover bg-surface-active shadow-glass-inset'
                        : 'border-surface-border/70 bg-void-50/45 active:bg-surface-hover'
                    }`}
                  >
                    <div className="relative w-full">
                      <WallpaperThumbnail id={wp.id} className="h-18" />
                      {isSelected && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white shadow-accent-glow">
                          <Check
                            aria-hidden="true"
                            className="h-3 w-3"
                            strokeWidth={3}
                          />
                        </span>
                      )}
                    </div>
                    <span
                      className={`truncate px-0.5 text-xs leading-tight ${
                        isSelected
                          ? 'font-semibold text-ink'
                          : 'font-medium text-ink-muted'
                      }`}
                    >
                      {wallpaperName}
                    </span>
                  </motion.button>
                )
              })}
            </div>

            {/* Fila rápida de color base para combinar con los patrones */}
            {wallpaperTone === 'pattern' && (
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-surface-border pt-3">
                <span className="shrink-0 whitespace-nowrap text-xs font-medium text-ink-muted">
                  {t('mobile.wallpaperSheet.accentLabel')}
                </span>
                <div
                  role="radiogroup"
                  aria-label={t('appearance.accentAria')}
                  className="flex items-center gap-1"
                >
                  {presets.map((preset) => {
                    const isSelected = preset.id === accentId
                    const accentName = t(`appearance.accents.${preset.id}`, {
                      defaultValue: preset.name,
                    })
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={accentName}
                        onClick={() => setAccent(preset.id)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <span
                          style={{ backgroundColor: preset.accent }}
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition-transform active:scale-90 ${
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
                        </span>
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
