import { type MotionValue, useMotionValue } from 'framer-motion'
import { createContext } from 'react'

// Posición X del mouse sobre el dock (Infinity cuando está afuera)
export const DockPointerContext = createContext<MotionValue<number> | null>(
  null,
)

export const DockPointerProvider = DockPointerContext.Provider

export function useDockPointer() {
  return useMotionValue(Number.POSITIVE_INFINITY)
}
