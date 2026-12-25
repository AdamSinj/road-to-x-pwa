/* Service worker Road to X : ouverture hors-ligne de la PWA (GitHub Pages). Version injectée par build.py.
   Réseau d'abord pour la page (les mises à jour arrivent), cache en secours hors-ligne. Ne touche JAMAIS aux requêtes cross-origin (Supabase). */
const CACHE = 'rtx-96b47a950e';
const SHELL = ['./', 'index.html', 'roadtox.webmanifest', 'icone-roadtox-180.png', 'icone-roadtox-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rtx-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
