import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'

function offlineShell(): Plugin {
  return {
    name: 'next-bouklye-offline-shell',
    generateBundle(_options, bundle) {
      const assets = new Set([
        '/',
        '/manifest.webmanifest',
        '/icons/icon.svg',
        '/icons/apple-touch-icon.png',
        '/icons/icon-192.png',
        '/icons/icon-512.png',
        '/assets/illustrations/hero-safety.webp',
        '/assets/illustrations/hero-privacy.webp',
        '/assets/illustrations/hero-vault.webp',
        '/assets/illustrations/guide-support.webp',
        '/assets/icons/menu.webp',
        '/assets/icons/home.webp',
        '/assets/icons/guide.webp',
        '/assets/icons/vault.webp',
        '/assets/icons/mask.webp',
        '/assets/icons/privacy.webp',
        '/assets/icons/lock.webp',
        '/assets/icons/guide-safety.webp',
        '/assets/icons/guide-online.webp',
        '/assets/icons/guide-rights.webp',
        '/assets/icons/guide-other.webp',
        '/assets/icons/guide-emergency.webp',
      ])
      for (const item of Object.values(bundle)) {
        if (item.fileName !== 'sw.js' && !item.fileName.endsWith('.map')) {
          assets.add(`/${item.fileName}`)
        }
      }
      const cacheVersion = createHash('sha256').update([...assets].sort().join('|')).digest('hex').slice(0, 12)
      const cacheName = `next-bouklye-${cacheVersion}`
      const source = `const CACHE=${JSON.stringify(cacheName)};\nconst SHELL=${JSON.stringify([...assets])};\nself.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL))));\nself.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});\nself.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('next-bouklye-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',event=>{const request=event.request;const url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname==='/enquete'||url.pathname.startsWith('/enquete/'))return;if(request.mode==='navigate'){event.respondWith(caches.match('/').then(hit=>hit||fetch(request)));return}if(SHELL.includes(url.pathname)){event.respondWith(caches.match(url.pathname).then(hit=>hit||fetch(request)))}});`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({ plugins: [react(), offlineShell()] })
