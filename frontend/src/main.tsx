import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import App from './App.tsx'
import { setupFetchInterceptor, fetchCsrfToken } from '@/services/csrfService'

// ── Initialize In-Memory CSRF Protection & Global Interceptor ───────────────
setupFetchInterceptor();
fetchCsrfToken().catch((err) => console.warn('[CSRF] Initial bootstrap token warning:', err));

// ── Dev: inject SESSION cookie onto localhost:5173 so Vite proxy forwards it ──
//
// The backend originally sets this cookie on localhost:8071.  When requests
// go through the Vite proxy (localhost:5173 → localhost:8071), the browser
// sends cookies for localhost:5173, NOT for localhost:8071.
//
// Fixing this by explicitly writing the cookie on the Vite dev origin so that
// every proxied request automatically carries it — no custom headers needed.
// In production the login flow sets the cookie on the correct origin.
//
// IMPORTANT: update this token whenever your backend session expires.
const DEV_SESSION = '771017ea-90e7-4967-ba1a-24965587c0bc'
// document.cookie = `SESSION=${DEV_SESSION}; path=/; SameSite=Lax`
console.info('[Dev] Manual SESSION cookie injection is currently disabled.')

// ── Unregister stale service workers ─────────────────────────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister()
      console.info('[SW] Unregistered stale service worker:', registration.scope)
    }
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
