import { motion } from 'framer-motion'
import { Maximize, Minimize, Minus, X } from 'lucide-react'
import {
  type ComponentProps,
  memo,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Rnd } from 'react-rnd'
import { SnapLayoutMenu } from '@/components/SnapLayoutMenu'
import {
  useWindowActions,
  useWindowStatus,
  type WindowItem,
} from '@/hooks/useWindows'
import { WINDOW_TITLE_KEYS } from '@/i18n'
import { duration, ease } from '@/utils/motion'
import { detectSnapZone, getSnapBounds, type SnapZone } from '@/utils/snap'
import { playSound } from '@/utils/sound'

type RndDragEvent = Parameters<
  NonNullable<ComponentProps<typeof Rnd>['onDrag']>
>[0]

interface WindowProps {
  windowItem: WindowItem
  initialSize?: { width: number; height: number }
  centerOnOpen?: boolean
  minWidth?: number
  minHeight?: number
  children: ReactNode
}

interface UnmaxDragState {
  anchorOffsetX: number
  anchorOffsetY: number
  parentRect: DOMRect
}

const TOP_PANEL_HEIGHT = 32

// Botones de la barra de título: área de clic amplia y punto de color chico
const CONTROL_BUTTON_CLASS =
  'flex h-7 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink/60'
const CONTROL_DOT_CLASS =
  'flex h-3 w-3 items-center justify-center rounded-full shadow-control transition-colors duration-150'
const CONTROL_GLYPH_CLASS =
  'h-2 w-2 text-black/60 opacity-0 transition-opacity duration-150 group-hover/controls:opacity-100 group-focus-within/controls:opacity-100'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function getPointerCoordinates(
  event: RndDragEvent,
): { clientX: number; clientY: number } | null {
  if (typeof TouchEvent !== 'undefined' && event instanceof TouchEvent) {
    const touch = event.touches[0] ?? event.changedTouches[0]
    return touch ? { clientX: touch.clientX, clientY: touch.clientY } : null
  }

  if (
    'clientX' in event &&
    'clientY' in event &&
    typeof event.clientX === 'number' &&
    typeof event.clientY === 'number'
  ) {
    return { clientX: event.clientX, clientY: event.clientY }
  }

  return null
}

// Desplazamiento desde el centro de la ventana hasta su ítem en el dock,
// para que minimizar "caiga" en el dock y restaurar salga desde ahí
function getMinimizeOffset(
  windowId: string,
  rect: { x: number; y: number; width: number; height: number },
) {
  if (typeof window === 'undefined') return { x: 0, y: 48 }

  const centerX = rect.x + rect.width / 2
  const centerY = TOP_PANEL_HEIGHT + rect.y + rect.height / 2

  const target = document.querySelector<HTMLElement>(
    `[data-dock-item="${CSS.escape(windowId)}"]`,
  )
  const targetRect = target?.getBoundingClientRect()
  const hasTarget = targetRect !== undefined && targetRect.width > 0

  const targetX = hasTarget
    ? targetRect.left + targetRect.width / 2
    : window.innerWidth / 2
  const targetY = Math.min(
    hasTarget ? targetRect.top + targetRect.height / 2 : window.innerHeight,
    window.innerHeight - 24,
  )

  return { x: targetX - centerX, y: targetY - centerY }
}

// Origen de apertura: emerge desde el ícono del escritorio o el ítem del dock
// que abrió la ventana, en lugar de escalar siempre desde el centro
function getOpenOriginOffset(
  windowId: string,
  rect: { x: number; y: number; width: number; height: number },
) {
  if (typeof window === 'undefined') return { x: 0, y: 12, scale: 0.92 }

  const activeTrigger =
    document.activeElement instanceof HTMLElement
      ? document.activeElement.closest<HTMLElement>(
          '[data-desktop-icon], [data-dock-item]',
        )
      : null

  const escapedId = CSS.escape(windowId)
  const trigger =
    activeTrigger ??
    document.querySelector<HTMLElement>(`[data-desktop-icon="${escapedId}"]`) ??
    document.querySelector<HTMLElement>(`[data-dock-item="${escapedId}"]`)

  const triggerRect = trigger?.getBoundingClientRect()
  if (!triggerRect || triggerRect.width === 0) {
    return { x: 0, y: 12, scale: 0.92 }
  }

  const centerX = rect.x + rect.width / 2
  const centerY = TOP_PANEL_HEIGHT + rect.y + rect.height / 2
  const triggerX = triggerRect.left + triggerRect.width / 2
  const triggerY = triggerRect.top + triggerRect.height / 2

  return {
    x: Math.round((triggerX - centerX) * 0.55),
    y: Math.round((triggerY - centerY) * 0.55),
    scale: 0.55,
  }
}

function getDesktopDimensions() {
  if (typeof window === 'undefined') {
    return { width: 1280, height: 720 }
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight - TOP_PANEL_HEIGHT,
  }
}

export const Window = memo(function Window({
  windowItem,
  initialSize,
  centerOnOpen = true,
  minWidth,
  minHeight,
  children,
}: WindowProps) {
  const { t } = useTranslation()
  const { isFocused } = useWindowStatus(windowItem.id)
  const titleKey = WINDOW_TITLE_KEYS[windowItem.id]
  const windowTitle = titleKey ? t(titleKey) : windowItem.title
  const titleId = useId()
  const frameRef = useRef<HTMLElement>(null)
  const {
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    snapWindow,
    setSnapPreview,
    focusWindow,
  } = useWindowActions()

  const resolvedInitialSize = windowItem.defaultSize ??
    initialSize ?? { width: 520, height: 380 }
  const resolvedMinWidth = minWidth ?? windowItem.minWidth ?? 320
  const resolvedMinHeight = minHeight ?? windowItem.minHeight ?? 220

  const [size, setSize] = useState(resolvedInitialSize)
  const [position, setPosition] = useState(() => {
    if (windowItem.defaultPosition) {
      return windowItem.defaultPosition
    }
    if (centerOnOpen && typeof window !== 'undefined') {
      const desktop = getDesktopDimensions()
      return {
        x: Math.max(0, Math.round((desktop.width - resolvedInitialSize.width) / 2)),
        y: Math.max(
          0,
          Math.round((desktop.height - resolvedInitialSize.height) / 2),
        ),
      }
    }
    return { x: 120, y: 64 }
  })
  const [desktopSize, setDesktopSize] = useState(getDesktopDimensions)
  const [isSnapMenuOpen, setIsSnapMenuOpen] = useState(false)
  const [justSnapped, setJustSnapped] = useState(false)
  const [openOrigin] = useState(() =>
    getOpenOriginOffset(windowItem.id, { ...position, ...size }),
  )

  const unmaxDragRef = useRef<UnmaxDragState | null>(null)
  const activePreviewRef = useRef<SnapZone | null>(null)
  const snapMenuOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const snapMenuCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )
  const snapFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )

  const { isMaximized, isMinimized, snapZone } = windowItem

  // Al pasar a ser la ventana activa (abrirla, Alt+` o al cerrar otra), el foco
  // del teclado entra en ella para que no quede en el body ni en otra ventana
  useEffect(() => {
    if (!isFocused || isMinimized) return
    const frame = frameRef.current
    if (!frame || frame.contains(document.activeElement)) return
    frame.focus({ preventScroll: true })
  }, [isFocused, isMinimized])

  useEffect(() => {
    const handleResize = () => setDesktopSize(getDesktopDimensions())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    return () => {
      if (snapMenuOpenTimerRef.current) {
        clearTimeout(snapMenuOpenTimerRef.current)
      }
      if (snapMenuCloseTimerRef.current) {
        clearTimeout(snapMenuCloseTimerRef.current)
      }
      if (snapFeedbackTimerRef.current) {
        clearTimeout(snapFeedbackTimerRef.current)
      }
    }
  }, [])

  const triggerSnapFeedback = () => {
    if (snapFeedbackTimerRef.current) {
      clearTimeout(snapFeedbackTimerRef.current)
    }
    setJustSnapped(true)
    playSound('select', { emphasis: 'subtle' })
    snapFeedbackTimerRef.current = setTimeout(() => {
      setJustSnapped(false)
      snapFeedbackTimerRef.current = null
    }, 280)
  }

  const clearSnapMenuTimers = () => {
    if (snapMenuOpenTimerRef.current) {
      clearTimeout(snapMenuOpenTimerRef.current)
      snapMenuOpenTimerRef.current = null
    }
    if (snapMenuCloseTimerRef.current) {
      clearTimeout(snapMenuCloseTimerRef.current)
      snapMenuCloseTimerRef.current = null
    }
  }

  const handleSnapMenuEnter = () => {
    clearSnapMenuTimers()
    snapMenuOpenTimerRef.current = setTimeout(() => {
      setIsSnapMenuOpen(true)
    }, 220)
  }

  const handleSnapMenuKeepOpen = () => {
    clearSnapMenuTimers()
    setIsSnapMenuOpen(true)
  }

  const handleSnapMenuLeave = () => {
    clearSnapMenuTimers()
    snapMenuCloseTimerRef.current = setTimeout(() => {
      setIsSnapMenuOpen(false)
    }, 180)
  }

  const snappedBounds = snapZone
    ? getSnapBounds(snapZone, desktopSize.width, desktopSize.height)
    : null

  const effectivePosition = isMaximized
    ? { x: 0, y: 0 }
    : snappedBounds
      ? { x: snappedBounds.x, y: snappedBounds.y }
      : position

  const effectiveSize = isMaximized
    ? { width: '100%', height: '100%' }
    : snappedBounds
      ? { width: snappedBounds.width, height: snappedBounds.height }
      : size

  const isEdgeDocked = isMaximized || snapZone !== null

  const visualRect = {
    ...effectivePosition,
    ...(isMaximized ? desktopSize : (snappedBounds ?? size)),
  }
  const minimizeOffset = isMinimized
    ? getMinimizeOffset(windowItem.id, visualRect)
    : { x: 0, y: 0 }

  const TitleIcon = windowItem.icon

  return (
    <Rnd
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      cancel=".window-no-drag"
      minWidth={resolvedMinWidth}
      minHeight={resolvedMinHeight}
      disableDragging={isMinimized}
      enableResizing={!isMaximized && !isMinimized}
      position={effectivePosition}
      size={effectiveSize}
      onDragStart={() => {
        clearSnapMenuTimers()
        setIsSnapMenuOpen(false)
        focusWindow(windowItem.id)
      }}
      onDrag={(event, data) => {
        const pointer = getPointerCoordinates(event)
        const parentRect = data.node.parentElement?.getBoundingClientRect()

        if (isMaximized || snapZone) {
          if (pointer && parentRect && parentRect.width > 0) {
            const currentRect = data.node.getBoundingClientRect()
            const grabX = clamp(
              pointer.clientX - currentRect.left,
              0,
              Math.max(1, currentRect.width),
            )
            const grabRatio = grabX / Math.max(1, currentRect.width)
            const anchorOffsetX = grabRatio * size.width
            const anchorOffsetY = clamp(
              pointer.clientY - currentRect.top,
              0,
              40,
            )

            const nextX = clamp(
              pointer.clientX - parentRect.left - anchorOffsetX,
              0,
              Math.max(0, parentRect.width - size.width),
            )
            const nextY = clamp(
              pointer.clientY - parentRect.top - anchorOffsetY,
              0,
              Math.max(0, parentRect.height - size.height),
            )

            unmaxDragRef.current = { anchorOffsetX, anchorOffsetY, parentRect }
            setPosition({ x: nextX, y: nextY })
          }

          snapWindow(windowItem.id, null)
          return
        }

        if (unmaxDragRef.current && pointer) {
          const { anchorOffsetX, anchorOffsetY, parentRect: savedRect } =
            unmaxDragRef.current
          const nextX = clamp(
            pointer.clientX - savedRect.left - anchorOffsetX,
            0,
            Math.max(0, savedRect.width - size.width),
          )
          const nextY = clamp(
            pointer.clientY - savedRect.top - anchorOffsetY,
            0,
            Math.max(0, savedRect.height - size.height),
          )
          setPosition({ x: nextX, y: nextY })
        }

        if (pointer && parentRect && parentRect.width > 0) {
          const zone = detectSnapZone(
            pointer.clientX - parentRect.left,
            pointer.clientY - parentRect.top,
            parentRect.width,
            parentRect.height,
          )
          activePreviewRef.current = zone
          setSnapPreview(zone)
        }
      }}
      onDragStop={(_event, data) => {
        const targetSnap = activePreviewRef.current
        activePreviewRef.current = null
        setSnapPreview(null)

        if (targetSnap) {
          unmaxDragRef.current = null
          snapWindow(windowItem.id, targetSnap)
          triggerSnapFeedback()
          return
        }

        if (unmaxDragRef.current) {
          unmaxDragRef.current = null
          return
        }

        if (!isMaximized && !snapZone) {
          setPosition({ x: data.x, y: data.y })
        }
      }}
      onResizeStart={() => {
        focusWindow(windowItem.id)
        if (snappedBounds) {
          setPosition({ x: snappedBounds.x, y: snappedBounds.y })
          setSize({ width: snappedBounds.width, height: snappedBounds.height })
          snapWindow(windowItem.id, null)
        }
      }}
      onResizeStop={(_event, _direction, ref, _delta, nextPosition) => {
        setSize({
          width: ref.offsetWidth,
          height: ref.offsetHeight,
        })
        setPosition(nextPosition)
      }}
      onMouseDown={() => focusWindow(windowItem.id)}
      style={{
        zIndex: windowItem.zIndex,
        pointerEvents: isMinimized ? 'none' : 'auto',
        cursor: 'var(--cursor-default)',
      }}
    >
      <motion.section
        ref={frameRef}
        data-window-frame
        data-window-id={windowItem.id}
        role="dialog"
        aria-labelledby={titleId}
        aria-hidden={isMinimized}
        inert={isMinimized}
        tabIndex={-1}
        onFocus={() => {
          if (!isFocused) focusWindow(windowItem.id)
        }}
        initial={{
          opacity: 0,
          scale: openOrigin.scale,
          x: openOrigin.x,
          y: openOrigin.y,
        }}
        animate={
          isMinimized
            ? {
                opacity: 0,
                scale: 0.18,
                x: minimizeOffset.x,
                y: minimizeOffset.y,
                transition: { duration: duration.slow, ease: ease.inOut },
              }
            : {
                opacity: 1,
                scale: 1,
                x: 0,
                y: 0,
                transition: { duration: duration.base, ease: ease.out },
              }
        }
        exit={{
          opacity: 0,
          scale: 0.88,
          transition: { duration: duration.fast, ease: ease.inOut },
        }}
        className={`@container flex h-full w-full origin-center flex-col overflow-hidden border bg-surface outline-none bg-glass-panel text-ink shadow-glass-inset backdrop-blur-glass transition-[box-shadow,border-color] duration-200 ${
          isEdgeDocked ? 'rounded-none' : 'rounded-window'
        } ${
          justSnapped
            ? 'border-accent/65 ring-1 ring-accent/35 shadow-window-focus'
            : isFocused
              ? 'border-surface-border-hover shadow-window-focus'
              : 'border-surface-border shadow-window-idle'
        }`}
      >
        <div
          onDoubleClick={() => toggleMaximizeWindow(windowItem.id)}
          className="window-drag-handle grid h-10 shrink-0 grid-cols-3 items-center px-3"
        >
          <div className="window-no-drag group/controls relative col-start-1 flex items-center justify-self-start">
            <button
              type="button"
              onClick={() => closeWindow(windowItem.id)}
              aria-label={t('windowControls.close', { title: windowTitle })}
              aria-keyshortcuts="Alt+W"
              title={t('windowControls.closeShortcut')}
              className={CONTROL_BUTTON_CLASS}
            >
              <span
                className={`${CONTROL_DOT_CLASS} ${
                  isFocused
                    ? 'bg-state-danger'
                    : 'bg-ink/20 group-hover/controls:bg-state-danger'
                }`}
              >
                <X
                  aria-hidden="true"
                  className={CONTROL_GLYPH_CLASS}
                  strokeWidth={3}
                />
              </span>
            </button>
            <button
              type="button"
              onClick={() => minimizeWindow(windowItem.id)}
              aria-label={t('windowControls.minimize', { title: windowTitle })}
              aria-keyshortcuts="Alt+M"
              title={t('windowControls.minimizeShortcut')}
              className={CONTROL_BUTTON_CLASS}
            >
              <span
                className={`${CONTROL_DOT_CLASS} ${
                  isFocused
                    ? 'bg-state-warning'
                    : 'bg-ink/20 group-hover/controls:bg-state-warning'
                }`}
              >
                <Minus
                  aria-hidden="true"
                  className={CONTROL_GLYPH_CLASS}
                  strokeWidth={3}
                />
              </span>
            </button>
            <div
              className="relative"
              onMouseEnter={handleSnapMenuEnter}
              onMouseLeave={handleSnapMenuLeave}
            >
              <button
                type="button"
                onClick={() => {
                  clearSnapMenuTimers()
                  setIsSnapMenuOpen(false)
                  toggleMaximizeWindow(windowItem.id)
                }}
                aria-label={t(
                  isMaximized
                    ? 'windowControls.restore'
                    : 'windowControls.maximize',
                  { title: windowTitle },
                )}
                className={CONTROL_BUTTON_CLASS}
              >
                <span
                  className={`${CONTROL_DOT_CLASS} ${
                    isFocused
                      ? 'bg-state-success'
                      : 'bg-ink/20 group-hover/controls:bg-state-success'
                  }`}
                >
                  {isMaximized ? (
                    <Minimize
                      aria-hidden="true"
                      className={CONTROL_GLYPH_CLASS}
                      strokeWidth={3}
                    />
                  ) : (
                    <Maximize
                      aria-hidden="true"
                      className={CONTROL_GLYPH_CLASS}
                      strokeWidth={3}
                    />
                  )}
                </span>
              </button>

              <SnapLayoutMenu
                isOpen={isSnapMenuOpen}
                activeZone={snapZone}
                isMaximized={isMaximized}
                onMouseEnter={handleSnapMenuKeepOpen}
                onMouseLeave={handleSnapMenuLeave}
                onSelect={(zone) => {
                  clearSnapMenuTimers()
                  setIsSnapMenuOpen(false)
                  snapWindow(windowItem.id, zone)
                  triggerSnapFeedback()
                }}
              />
            </div>
          </div>

          <span
            className={`col-start-2 flex min-w-0 items-center gap-1.5 justify-self-center text-[13px] font-medium tracking-tight transition-colors duration-200 ${
              isFocused ? 'text-ink' : 'text-ink-faint'
            }`}
          >
            {TitleIcon && (
              <TitleIcon
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={2}
              />
            )}
            <span id={titleId} className="truncate">
              {windowTitle}
            </span>
          </span>
        </div>

        <div className="flex-1 overflow-auto px-4 pt-4 text-[15px] select-text @[640px]:px-5 @[900px]:px-6 @[900px]:pt-5">
          <div className="flex min-h-full flex-col pb-6">{children}</div>
        </div>
      </motion.section>
    </Rnd>
  )
})

export default Window
