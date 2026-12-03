import { AnimatePresence, motion } from 'framer-motion'
import { useSnapPreview } from '@/hooks/useWindows'
import { transition } from '@/utils/motion'
import type { SnapZone } from '@/utils/snap'

function getPreviewPositionClass(zone: SnapZone): string {
  switch (zone) {
    case 'maximize':
      return 'inset-2'
    case 'left':
      return 'inset-y-2 left-2 right-[calc(50%+4px)]'
    case 'right':
      return 'inset-y-2 left-[calc(50%+4px)] right-2'
    case 'top-left':
      return 'top-2 bottom-[calc(50%+4px)] left-2 right-[calc(50%+4px)]'
    case 'top-right':
      return 'top-2 bottom-[calc(50%+4px)] left-[calc(50%+4px)] right-2'
    case 'bottom-left':
      return 'top-[calc(50%+4px)] bottom-2 left-2 right-[calc(50%+4px)]'
    case 'bottom-right':
      return 'top-[calc(50%+4px)] bottom-2 left-[calc(50%+4px)] right-2'
  }
}

export function SnapPreviewOverlay() {
  const snapPreview = useSnapPreview()

  return (
    <AnimatePresence>
      {snapPreview && (
        <motion.div
          layout
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={transition.fast}
          className={`pointer-events-none absolute z-[900] rounded-window border border-accent/50 bg-accent/12 shadow-window backdrop-blur-xs ${getPreviewPositionClass(snapPreview)}`}
        />
      )}
    </AnimatePresence>
  )
}

export default SnapPreviewOverlay
