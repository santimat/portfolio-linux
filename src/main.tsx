import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/css/global.css'
import '@/i18n'
import '@/stores/themeStore'
import App from '@/App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
