import { AnimatePresence, motion } from 'framer-motion'
import { transition } from '@/utils/motion'
import type { SnapZone } from '@/utils/snap'

interface SnapLayoutMenuProps {
  isOpen: boolean
  activeZone: SnapZone | null
  isMaximized: boolean
  onSelect: (zone: SnapZone) => void
  onMouseEnter: () => void
  onMouseLeave: () => void
}

export function SnapLayoutMenu({
  isOpen,
  activeZone,
  isMaximized,
  onSelect,
  onMouseEnter,
  onMouseLeave,
}: SnapLayoutMenuProps) {
  const cellClass = (zone: SnapZone) => {
    const isActive =
      (zone === 'maximize' && isMaximized) || activeZone === zone
    return `cursor-pointer rounded-[4px] border transition-colors ${
      isActive
        ? 'border-accent bg-accent/35'
        : 'border-surface-border bg-surface hover:border-surface-border-hover hover:bg-accent/25'
    }`
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="menu"
          aria-label="Acomodar ventana"
          initial={{ opacity: 0, y: -4, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.96 }}
          transition={transition.fast}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="window-no-drag absolute left-0 top-full z-50 mt-2 flex items-center gap-2 rounded-icon border border-surface-border bg-void-50/90 bg-glass-panel p-2 shadow-window backdrop-blur-glass"
        >
          {/* Mitades */}
          <div className="grid h-10 w-14 grid-cols-2 gap-1">
            <button
              type="button"
              role="menuitem"
              title="Mitad izquierda"
              aria-label="Acomodar a la izquierda"
              onClick={() => onSelect('left')}
              className={cellClass('left')}
            />
            <button
              type="button"
              role="menuitem"
              title="Mitad derecha"
              aria-label="Acomodar a la derecha"
              onClick={() => onSelect('right')}
              className={cellClass('right')}
            />
          </div>

          {/* Cuadrantes */}
          <div className="grid h-10 w-14 grid-cols-2 grid-rows-2 gap-1">
            <button
              type="button"
              role="menuitem"
              title="Superior izquierda"
              aria-label="Acomodar arriba a la izquierda"
              onClick={() => onSelect('top-left')}
              className={cellClass('top-left')}
            />
            <button
              type="button"
              role="menuitem"
              title="Superior derecha"
              aria-label="Acomodar arriba a la derecha"
              onClick={() => onSelect('top-right')}
              className={cellClass('top-right')}
            />
            <button
              type="button"
              role="menuitem"
              title="Inferior izquierda"
              aria-label="Acomodar abajo a la izquierda"
              onClick={() => onSelect('bottom-left')}
              className={cellClass('bottom-left')}
            />
            <button
              type="button"
              role="menuitem"
              title="Inferior derecha"
              aria-label="Acomodar abajo a la derecha"
              onClick={() => onSelect('bottom-right')}
              className={cellClass('bottom-right')}
            />
          </div>

          {/* Pantalla completa */}
          <div className="grid h-10 w-14">
            <button
              type="button"
              role="menuitem"
              title="Maximizar"
              aria-label="Maximizar ventana"
              onClick={() => onSelect('maximize')}
              className={cellClass('maximize')}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SnapLayoutMenu
