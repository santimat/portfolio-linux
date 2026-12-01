import { AnimatePresence, motion } from 'framer-motion'
import { useSnapPreview } from '@/hooks/useWindows'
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
          key={snapPreview}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className={`pointer-events-none absolute z-[900] rounded-window border border-surface-border-hover bg-surface-active/65 shadow-window backdrop-blur-xs ${getPreviewPositionClass(snapPreview)}`}
        />
      )}
    </AnimatePresence>
  )
}

export default SnapPreviewOverlay
