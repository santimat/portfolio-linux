import { AnimatePresence, motion } from 'framer-motion'
import { AppWindow } from 'lucide-react'
import { DockContextMenu } from '@/components/DockContextMenu'
import { DockButton } from '@/components/layout/DockButton'
import { useWindows } from '@/hooks/useWindows'
import { transition } from '@/utils/motion'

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
        className="mx-0.5 mb-3 h-7 w-px self-end bg-surface-border"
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
              initial={{ opacity: 0, scale: 0.7, width: 0 }}
              animate={{ opacity: 1, scale: 1, width: 'auto' }}
              exit={{ opacity: 0, scale: 0.7, width: 0 }}
              transition={transition.fast}
              className="flex flex-col items-center"
            >
              <DockButton
                dockItemId={win.id}
                label={win.title}
                isOpen
                isFocused={isFocused}
                isMenuOpen={isMenuOpen}
                onClick={handleClick}
                onToggleMenu={() => onOpenMenu(isMenuOpen ? null : win.id)}
                buttonClassName={isFocused ? 'text-ink' : 'text-ink-muted hover:text-ink'}
                contextMenu={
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
                }
              >
                <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.85} />
              </DockButton>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </>
  )
}

export default RunningAppsDock
