// Jeu disponible sans connexion, avec la tenue de base ; les autres se gardent quand on les porte. Code : réseau d'abord. Images numérotées : mémoire d'abord.
const CACHE = 'saute-nuage-3', BASE = ['./', 'style.css', 'manifest.webmanifest', ...['outils', 'rendu', 'monde', 'vol', 'scene', 'son', 'interface', 'hangar', 'comptoir', 'main'].map(n => `jeu/${n}.js`), 'img/index.json', 'img/icone-192.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(BASE.map(u => new Request(u, { cache: 'no-cache' }))); const ix = await (await c.match('img/index.json')).json();
  await c.addAll([...Object.keys(ix.images), 'objets', 'titre', 'etal', ...Array.from({ length: ix.voiles.duvet }, (_, i) => 'voile-duvet-' + i), ...Array.from({ length: ix.pilotes['classique-assise'] }, (_, i) => 'pilote-classique-assise-' + i)].map(n => n + '.webp').concat('voile-duvet.json', 'pilote-classique-assise.json').map(n => `img/${n}?v=${ix.v}`)); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('saute-nuage-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.searchParams.has('v')) e.respondWith((async () => { const c = await caches.open(CACHE), m = await c.match(e.request); if (m) return m; const r = await fetch(e.request); if (r.ok) { await c.delete(e.request, { ignoreSearch: true }); await c.put(e.request, r.clone()); } return r; })());
  else e.respondWith((async () => { const c = await caches.open(CACHE), nav = e.request.mode === 'navigate', cle = nav ? './' : e.request; const reseau = fetch(nav ? e.request : new Request(e.request, { cache: 'no-cache' })).then(async r => { if (r.ok) await c.put(cle, r.clone()); return r; }), garde = await c.match(cle, { ignoreSearch: nav }); if (!garde) return reseau;
    return Promise.race([reseau.catch(() => garde), new Promise(r => setTimeout(() => r(garde.clone()), 2500))]); })());
});
