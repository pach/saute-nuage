// Jeu disponible sans connexion, avec la tenue de base ; les autres se gardent quand on les porte.
// Une réserve par version, remplie d'un bloc : page, code et images vont toujours ensemble. publier.sh inscrit le numéro.
const VERSION = '12490dd', CACHE = 'saute-nuage-' + VERSION, BASE = ['./', 'style-12490dd.css', 'manifest.webmanifest', ...['outils', 'calcul', 'ailes', 'rendu', 'monde', 'gabarit', 'vol', 'rejeu', 'horloge', 'scores', 'carnet', 'fanions', 'dates', 'enligne', 'pseudo', 'scene', 'son', 'interface', 'hangar', 'comptoir', 'main'].map(n => `jeu-12490dd/${n}.js`), 'img/index-12490dd.json', 'img/icone-192.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  if (VERSION === 'dev') return self.skipWaiting();
  const c = await caches.open(CACHE); await c.addAll(BASE.map(u => new Request(u, { cache: 'no-cache' }))); const ix = await (await c.match('img/index-12490dd.json')).json();
  const images = [...Object.keys(ix.images), 'objets', 'titre', 'etal', ...Array.from({ length: ix.voiles.duvet }, (_, i) => 'voile-duvet-' + i), ...Array.from({ length: ix.pilotes['classique-assise'] }, (_, i) => 'pilote-classique-assise-' + i)].map(n => n + '.webp').concat('voile-duvet.json', 'pilote-classique-assise.json').map(n => `img/${n}?v=${ix.v}`);
  for (const k of await caches.keys()) if (k.startsWith('saute-nuage-') && k !== CACHE) { const a = await caches.open(k); for (const q of await a.keys()) if (new URL(q.url).searchParams.get('v') === String(ix.v)) await c.put(q, await a.match(q)); } // images inchangées : pas de second téléchargement
  const manque = []; for (const u of images) if (!await c.match(u)) manque.push(u); await c.addAll(manque); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('saute-nuage-') && (k !== CACHE || VERSION === 'dev')) await caches.delete(k);
  if (VERSION === 'dev') await self.registration.unregister(); else await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (VERSION === 'dev' || e.request.method !== 'GET' || u.origin !== location.origin) return;
  // la page vient du réseau si possible ; hors connexion ou réseau lent, celle de la réserve, avec tout ce qui va avec
  if (e.request.mode === 'navigate') return e.respondWith((async () => { const garde = await (await caches.open(CACHE)).match('./'), reseau = fetch(e.request.url, { cache: 'no-cache' }); if (!garde) return reseau; return Promise.race([reseau.then(r => r.ok ? r : garde.clone()).catch(() => garde.clone()), new Promise(r => setTimeout(() => r(garde.clone()), 2500))]); })());
  e.respondWith((async () => { const c = await caches.open(CACHE), m = await c.match(e.request); if (m) return m; const r = await fetch(e.request); if (r.ok && u.searchParams.has('v')) await c.put(e.request, r.clone()).catch(() => {}); return r; })()); // mémoire pleine : on joue quand même
});
