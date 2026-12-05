import { createContext, useContext } from 'react'

export type WindowVariant = 'desktop' | 'mobile'

const WindowVariantContext = createContext<WindowVariant>('desktop')

export const WindowVariantProvider = WindowVariantContext.Provider

export function useWindowVariant(): WindowVariant {
  return useContext(WindowVariantContext)
}
