import { AnimatePresence, motion } from 'framer-motion'
import { AppWindow } from 'lucide-react'
import { DockContextMenu } from '@/components/DockContextMenu'
import { useWindows } from '@/hooks/useWindows'

const PINNED_DOCK_IDS = new Set([
  'about',
  'social-x',
  'social-linkedin',
  'social-github',
])

interface RunningAppsDockProps {
  openMenuId: string | null
  onOpenMenu: (id: string | null) => void
}

export function RunningAppsDock({
  openMenuId,
  onOpenMenu,
}: RunningAppsDockProps) {
  const { windows, focusedWindowId, focusWindow, minimizeWindow, closeWindow } =
    useWindows()
  const runningApps = windows.filter((win) => !PINNED_DOCK_IDS.has(win.id))

  if (runningApps.length === 0) return null

  return (
    <>
      <span
        aria-hidden="true"
        className="mx-0.5 h-7 w-px bg-surface-border"
      />

      <AnimatePresence initial={false}>
        {runningApps.map((win) => {
          const Icon = win.icon ?? AppWindow
          const isFocused = focusedWindowId === win.id && !win.isMinimized
          const isMenuOpen = openMenuId === win.id

          const handleClick = () => {
            onOpenMenu(null)
            if (isFocused) {
              minimizeWindow(win.id)
            } else {
              focusWindow(win.id)
            }
          }

          return (
            <motion.div
              key={win.id}
              data-dock-item={win.id}
              initial={{ opacity: 0, scale: 0.7, width: 0 }}
              animate={{ opacity: 1, scale: 1, width: 'auto' }}
              exit={{ opacity: 0, scale: 0.7, width: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex flex-col items-center"
            >
              {!isMenuOpen && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-surface-border bg-void-50/90 px-2 py-0.5 text-[11px] font-medium text-ink opacity-0 shadow-window backdrop-blur-glass transition-opacity duration-150 group-hover:opacity-100"
                >
                  {win.title}
                </span>
              )}

              <DockContextMenu
                isOpen={isMenuOpen}
                label={win.title}
                isWindowOpen
                isWindowFocused={isFocused}
                onOpenOrFocus={() => focusWindow(win.id)}
                onMinimize={() => minimizeWindow(win.id)}
                onCloseWindow={() => closeWindow(win.id)}
                onDismiss={() => onOpenMenu(null)}
              />

              <motion.button
                type="button"
                onClick={handleClick}
                onContextMenu={(event) => {
                  event.preventDefault()
                  onOpenMenu(isMenuOpen ? null : win.id)
                }}
                aria-label={win.title}
                whileHover={{ y: -4, scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-icon border transition-colors ${
                  isFocused
                    ? 'border-surface-border-hover bg-surface-active text-ink'
                    : 'border-surface-border bg-surface text-ink-muted hover:border-surface-border-hover hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.85} />
              </motion.button>
              <span
                aria-hidden="true"
                className={`mt-1 h-1 w-1 rounded-full transition-colors ${
                  isFocused
                    ? 'bg-accent shadow-accent-glow'
                    : 'bg-ink-muted/60'
                }`}
              />
            </motion.div>
          )
        })}
      </AnimatePresence>
    </>
  )
}

export default RunningAppsDock
