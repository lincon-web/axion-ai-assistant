
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import PWAUpdatePrompt from './components/pwa/PWAUpdatePrompt'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <>
      <App />
      <PWAUpdatePrompt />
    </>
  </StrictMode>,
)
