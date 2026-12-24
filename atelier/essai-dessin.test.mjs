// Dessine chaque situation avec un faux moteur de rendu : une erreur dans scene.js figerait le jeu. Lancer : node --test atelier/essai-dessin.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerScene } from '../public/jeu/scene.js'; import { creerVol } from '../public/jeu/vol.js';
const lire = n => JSON.parse(readFileSync(new URL(`../public/img/${n}.json`, import.meta.url))), ix = lire('index');
const im = new Proxy({}, { get: (_, nom) => ({ nom, w: 100, h: 100, ox: 0, oy: 0 }) });
function scene() {
  const vus = [], fini = (...n) => assert.ok(n.every(Number.isFinite), 'position illisible'), R = { debut() {}, fin() {}, img: (t, a, b, c, d, x, y, w, h) => { fini(x, y, w, h); vus.push(t.nom); }, trait: (t, a, b, c, d, x, y, X, Y) => fini(x, y, X, Y) };
  const s = creerScene(new Proxy(R, { get: (o, k) => o[k] ?? (() => {}) }), { im, objets: ix.objets }), n = k => ({ vues: lire(k), planches: Array.from({ length: 4 }, () => ({ nom: 'pilote' })) });
  s.habiller([n('voile-duvet'), n('pilote-classique-assise')]); return { s, vus };
}
const vol = (mode = 'arcade') => { const j = creerVol(ix, mode, 4, () => {}); for (let i = -1; i < 7; i++) j.monde.troncon(i).ballons = []; return j; };
/** Dessine deux secondes, et vérifie que le pilote est là à chaque image. */
function filmer(j, nom) { const { s, vus } = scene(); s.caler(j.v); for (let i = 0; i < 60; i++) { j.pas(1 / 30, i / 30); s.camera(j.v, j.monde, 1 / 30); vus.length = 0; s.dessiner(j, i / 30, {}); assert.ok(vus.includes('pilote'), nom + ' : pilote absent'); } }
const LIEUX = { arbres: [750, 20], cables: [4050, 78], eau: [4550, -.1], berge: [4508, -.1], pose: [400, -.1], cible: [1365, -.1] };
for (const [nom, [x, haut]] of Object.entries(LIEUX)) for (const th of [0, Math.PI]) test(`${nom}, ${th ? 'gauche' : 'droite'}`, () => {
  const j = vol('balade'); j.cmd.frein = 2; Object.assign(j.v, { ph: 'vol', x, h: j.monde.sol(x) + haut, v: 20, vs: 3, vsb: 3, b: .65, deb: 1, tl: 10, reel: 60, temps: 10, tfrein: 60, gonf: 1, th });
  filmer(j, nom); assert.ok(j.v.fin, 'le vol est fini'); j.treuiller(); filmer(j, nom + ' puis treuil');
});
test('en vol et au départ', () => { filmer(vol(), 'départ'); const j = vol(); Object.assign(j.v, { ph: 'vol', x: 400, h: 300, v: 55, tl: 10, reel: 60, gonf: 1 }); filmer(j, 'vol'); });
test('avalé par l’orage', () => { const j = vol(); Object.assign(j.v, { ph: 'vol', x: 400, h: 120, v: 30, tl: 10, reel: 60, temps: 80, orage: 390, gonf: 1 }); const { s } = scene(); s.caler(j.v); for (let i = 0; i < 40; i++) { j.pas(1 / 30, i / 30); s.camera(j.v, j.monde, 1 / 30); s.dessiner(j, i / 30, {}); } assert.equal(j.v.fin.lieu, 'orage'); });
