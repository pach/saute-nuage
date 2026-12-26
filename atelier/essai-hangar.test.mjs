// Le hangar ouvert de la version locale. Lancer : node --test atelier/essai-hangar.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const m = new Map([['saute-nuage.hangar', JSON.stringify({ plumes: 7, a: {}, porte: { voile: 'albatros', sellette: 'obus', pilote: 'constructor' } })]]);
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) } });
const h = await import('../public/jeu/hangar.js'), lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('site public : rien de gratuit', () => { assert.equal(h.possede('voile', 'albatros'), false); assert.equal(h.porter('voile', 'albatros'), false); assert.equal(h.porte().voile, 'duvet'); });
test('version locale : tout se porte, la tenue est retrouvée, les plumes restent', () => {
  h.toutOuvrir(); assert.deepEqual(h.porte(), { voile: 'albatros', couleur: 'lagon', sellette: 'obus', pilote: 'classique' });
  for (const r in h.RAYONS) for (const k in h.RAYONS[r]) assert.ok(h.porter(r, k), k); assert.equal(h.plumes(), 7);
});
test('publier.sh ferme l’accès libre : il remplace le numéro que main.js compare', () => { assert.match(lire('public/jeu/main.js'), /const VERSION = 'dev';[^\n]*\nif \(VERSION === 'dev'\) hangar\.toutOuvrir\(\)/); assert.match(lire('publier.sh'), /s\/VERSION = 'dev'\/VERSION = '\$n'\//); });
test('bouton de hauteur : créé en local seulement, absent de la page, et le vol ne compte pas', () => { const m = lire('public/jeu/main.js'); assert.match(m, /if \(VERSION === 'dev'\) \{\n  const b = [^\n]*jeu\.essai = jeu\.v\.remorque = true/); assert.ok(!lire('public/index.html').includes('essai-hauteur')); assert.match(m, /!jeu\.essai && noterVol\(/); });
