// WANDERING PRINCE — service worker (home-screen install + offline play)
// Bump VERSION whenever game files change so phones fetch the new build.
const VERSION = 'wc-0.9.0';
const CORE = ['./', './index.html', './WanderingCrown.html', './manifest.json', './js/data.js', './js/i18n.js', './js/art.js', './js/audio.js', './js/skart.js', './js/skills.js', './js/deathart.js', './js/death.js','./js/lord.js','./js/pbr.js', './js/game.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// HTML / scripts: network first (latest build), cache as fallback. Everything else: cache first.
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const fresh = /\.(html|js|json)$|\/$/.test(new URL(req.url).pathname);
  const save = r => { if (r && r.ok && r.status === 200) { const c = r.clone(); caches.open(VERSION).then(ca => ca.put(req, c)); } return r; };
  e.respondWith(fresh ? fetch(req).then(save).catch(() => caches.match(req))
                      : caches.match(req).then(h => h || fetch(req).then(save)));
});
