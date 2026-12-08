// Network-only: never cache personal API responses, OAuth or credentials.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate')
    e.respondWith(fetch(e.request).catch(() => new Response('Random Media necesita conexión a Internet. Volvé a intentar cuando tengas conexión.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))); });
