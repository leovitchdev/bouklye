import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/poppins/latin-800.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  let waitingWorker: ServiceWorker | undefined
  let reloadAfterUpdate = false
  const announceUpdate = () => window.dispatchEvent(new Event('next-bouklye:update-ready'))

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadAfterUpdate) window.location.reload()
  })
  window.addEventListener('next-bouklye:activate-update', () => {
    if (!waitingWorker) return
    reloadAfterUpdate = true
    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
  })

  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((registration) => {
    if (registration.waiting && navigator.serviceWorker.controller) {
      waitingWorker = registration.waiting
      announceUpdate()
    }
    registration.addEventListener('updatefound', () => {
      const candidate = registration.installing
      if (!candidate) return
      candidate.addEventListener('statechange', () => {
        if (candidate.state === 'installed' && navigator.serviceWorker.controller) {
          waitingWorker = candidate
          announceUpdate()
        }
      })
    })
  }).catch(() => {
    // The online app remains usable if browser policy prevents service worker setup.
  })
}
