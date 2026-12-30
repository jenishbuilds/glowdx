import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import App from './App.tsx'

// Restore deep-link path redirected by 404.html on GitHub Pages
try {
  const saved = sessionStorage.getItem('glowdx_redirect')
  if (saved) {
    sessionStorage.removeItem('glowdx_redirect')
    const base = '/glowdx/'
    const relative = saved.startsWith(base) ? '/' + saved.slice(base.length) : saved
    if (relative !== '/') {
      window.history.replaceState(null, '', relative)
    }
  }
} catch {
  // ignore
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)