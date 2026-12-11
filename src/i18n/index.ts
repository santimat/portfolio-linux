import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import { en } from '@/i18n/locales/en'
import { es } from '@/i18n/locales/es'
import { pt } from '@/i18n/locales/pt'

export type AppLanguage = 'es' | 'en' | 'pt'

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['es', 'en', 'pt']

export function resolveLanguage(lng?: string): AppLanguage {
  if (!lng) return 'es'
  const base = lng.toLowerCase().split('-')[0]
  if (base === 'en') return 'en'
  if (base === 'pt') return 'pt'
  return 'es'
}

export function getDateLocale(lng?: string): string {
  const resolved = resolveLanguage(lng ?? i18n.resolvedLanguage ?? i18n.language)
  if (resolved === 'en') return 'en-US'
  if (resolved === 'pt') return 'pt-BR'
  return 'es-AR'
}

export const WINDOW_TITLE_KEYS: Record<string, string> = {
  about: 'windows.about',
  projects: 'windows.projects',
  certificates: 'windows.certificates',
  feedback: 'windows.feedback',
  games: 'windows.games',
  stack: 'windows.stack',
  appearance: 'windows.appearance',
  github: 'windows.github',
  linkedin: 'windows.linkedin',
  x: 'windows.x',
  'stack-game': 'windows.stackGame',
  sudoku: 'windows.sudoku',
}

function syncDocumentLang(lng?: string) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = resolveLanguage(lng)
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      es: { translation: es },
      en: { translation: en },
      pt: { translation: pt },
    },
    supportedLngs: ['es', 'en', 'pt'],
    fallbackLng: 'es',
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'portfolio-lang',
    },
  })

syncDocumentLang(i18n.resolvedLanguage ?? i18n.language)

i18n.on('languageChanged', (lng) => {
  syncDocumentLang(lng)
})

export default i18n
