self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || ![location.origin, 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'].includes(u.origin) || u.pathname.startsWith('/api')) return;
  e.respondWith(caches.open('sr').then(async c => {
    try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
    catch { return c.match(e.request); }
  }));
});
