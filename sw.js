/* Study Room service worker: precached app shell for offline use,
   network-first everywhere else so deploys go live immediately, fonts cache-first. */
const VER = 'qabas-v131';
const SHELL = ['/', '/js/layout-loader.js', '/js/next-up.js', '/js/mistakes.js', '/css/next-up.css', '/css/contrast.css', '/js/contrast.js', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png', '/css/deck.css', '/css/modes-hub.css', '/js/modes-hub.js', '/assets/avatars/is_m1.webp', '/assets/avatars/is_m2.webp', '/assets/avatars/is_m3.webp', '/assets/avatars/is_m4.webp', '/assets/avatars/is_f1.webp', '/assets/avatars/is_f2.webp', '/assets/avatars/is_f3.webp', '/assets/avatars/is_f4.webp',  '/js/deck-layout.js', '/js/hooks.js',
  '/js/core.js',
  '/js/smart-study.js', '/js/polish-ux.js', '/js/subjects-timeline.js', '/css/subjects-timeline.css', '/css/scene-hub.css', '/js/scene-hub.js', '/css/cozy-layout.css', '/js/cozy-layout.js', '/css/luxe-layout.css', '/js/luxe-layout.js', '/css/home-extras.css', '/js/home-extras.js', '/css/glass-layout.css', '/js/glass-layout.js', '/css/hud-layout.css', '/js/hud-layout.js', '/assets/avatars/s1.webp', '/assets/avatars/s2.webp', '/assets/avatars/s3.webp', '/assets/avatars/s4.webp', '/assets/avatars/m1.webp', '/assets/avatars/m2.webp', '/assets/avatars/f1.webp', '/assets/avatars/f2.webp', '/assets/avatars/m3.webp', '/assets/avatars/m4.webp', '/assets/avatars/f3.webp', '/assets/avatars/f4.webp', '/css/avatars.css', '/js/avatars.js', '/css/smart-study.css', '/css/polish-ux.css',
  '/js/focus-leaderboard.js',
  '/js/menu-account.js',
  '/js/timer-persistence.js',
  '/js/missed-time.js',
  '/js/subjects-garden.js',
  '/js/themes.js',
  '/js/navigation.js',
  '/js/ambience-buddy.js',
  '/js/goal-layout.js',
  '/js/classic-layout.js',
  '/js/progress-studio.js',
  '/js/light-mode.js',
  '/js/language-rooms.js',
  '/js/cloud-sync.js',
  '/js/review.js',
  '/js/subject-goals.js',
  '/js/feature-toggles.js',
  '/js/tournament.js',
  '/js/boot.js',
  '/js/reveal.js',
  '/js/trophies.js',
  '/css/base.css',
  '/css/themes.css',
  '/css/navigation.css',
  '/css/pages.css',
  '/css/layout.css',
  '/css/effects.css',
  '/css/classic.css',
  '/css/studio.css',
  '/css/light-mode.css',
  '/css/features.css',
  '/css/mode-toggle.css',
  '/css/review.css',
  '/css/toggles.css',
  '/css/tournament.css',
  '/css/trophies.css'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(async c => {
    await Promise.allSettled(SHELL.map(p => c.add(p)));
    self.skipWaiting();
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VER) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || ![location.origin, ...FONTS].includes(u.origin) || u.pathname.startsWith('/api')) return;
  e.respondWith((async () => {
    const c = await caches.open(VER);
    if (FONTS.includes(u.origin)) { // fonts never change: cache-first
      const hit = await c.match(e.request);
      if (hit) return hit;
    }
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch {
      return (await c.match(e.request)) || (e.request.mode === 'navigate' && c.match('/')) || Response.error();
    }
  })());
});
