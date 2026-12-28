// Troque a versão sempre que mudar algum arquivo de public/.
const CACHE_NAME = 'sesci-nuvem-v2-20261228';
const APP_SHELL = ['/', '/assistente.js', '/manifest.json', '/libs/estilos.css', '/libs/html2canvas.min.js', '/libs/jspdf.umd.min.js', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Só a tela principal e os arquivos dela. API, página pública e importação vão sempre à rede.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !APP_SHELL.includes(url.pathname)) return;
  if (url.pathname === '/') {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE_NAME).then(c => c.put('/', copia)); } return r; }).catch(() => caches.match('/')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
