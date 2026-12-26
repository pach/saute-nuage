// Essai des fins de vol. Lancer : node --test atelier/essai-atterrissage.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerVol } from '../public/jeu/vol.js'; import { reglage } from '../public/jeu/ailes.js';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url)));
/** Fait toucher le sol à l'abscisse x en un pas ; haut : hauteur au-dessus du sol. */
function toucher(x, plus = {}, frein = 2, mode = 'arcade', haut = -.1) {
  const j = creerVol(ix, mode, 4, () => {}), { v, monde, cmd } = j;
  for (let i = -1; i < 7; i++) Object.assign(monde.troncon(i), { plumes: [], ballons: [] });
  cmd.frein = frein;
  Object.assign(v, { ph: 'vol', x, h: monde.sol(x) + haut, v: 20, vs: 3, vsb: 3, b: .65, deb: 1, tl: 10, reel: 60, temps: 10, tfrein: 60, pts: 1200, max: x }, plus);
  j.pas(1 / 60, 60); return j;
}
const CAS = { // arguments, réussi, titre, bonus, lieu
  'en pleine cible': [[1365], true, 'En plein dans la cible !', .5, ''],
  'sur la cible': [[1390], true, 'Sur la cible', .25, ''],
  'terrain': [[1230], true, 'Bien posé', .1, ''],
  'terrain, arrondi': [[1230, {}, 3], true, 'Bien posé', .2, ''],
  'sommet': [[1676], true, 'Posé au sommet', .3, ''],
  'champ': [[400], true, 'Hors terrain', 0, ''],
  'prairie': [[60], true, 'Hors terrain', 0, ''],
  'montagne': [[-800], true, 'Hors terrain', 0, ''],
  'hors terrain, arrondi': [[60, {}, 3], true, 'Hors terrain', 0, ''],
  'pente': [[1620], false, 'Contre la pente', -.25, 'sol'],
  'village': [[1000], false, 'Terrain impossible', -.25, 'sol'],
  'trop vite': [[60, { v: 80 }], false, 'Trop vite', -.25, 'sol'],
  'trop dur': [[60, { vs: 30, vsb: 30, tfrein: 0 }], false, 'Trop dur', -.25, 'sol'],
  'forêt': [[750, {}, 2, 'arcade', 10], false, 'Dans les arbres', -.25, 'arbres'],
  'câbles': [[4050, {}, 2, 'arcade', 78], false, 'Dans les câbles', -.25, 'cables'],
  'lac': [[4550], false, 'À l’eau !', -.25, 'eau'],
  'berge du lac': [[4508], false, 'Terrain impossible', -.25, 'sol'],
  'autre berge': [[4790], false, 'Terrain impossible', -.25, 'sol'],
  'orage': [[400, { temps: 80, orage: 390 }, 2, 'arcade', 100], false, 'Avalé par l’orage', -1, 'orage'],
};
for (const [nom, [args, ok, titre, bonus, lieu]] of Object.entries(CAS)) test(nom, () => {
  const f = toucher(...args).v.fin;
  assert.deepEqual([f.ok, f.titre, f.lieu, f.valide], [ok, titre, lieu, ok]);
  assert.ok(Math.abs(f.bonus - bonus) < 1e-9, `bonus ${f.bonus}`);
  assert.equal(f.total, Math.round((f.distance + f.pts) * Math.max(0, 1 + bonus)));
});
test('le secours évite la pénalité', () => { const { v } = toucher(60, { v: 80, secours: 1 }); assert.equal(v.fin, null); assert.equal(v.ph, 'vol'); assert.equal(v.secours, 0); });
test('un vol au treuil ne valide pas la distance', () => {
  const j = toucher(60, { v: 80 }, 2, 'balade'); j.treuiller(); assert.equal(j.v.fin, null); assert.equal(j.v.remorque, true);
  Object.assign(j.v, { ph: 'vol', x: 400, h: j.monde.sol(400) - .1, v: 20, vs: 3, vsb: 3, deb: 1, tl: 10, tfrein: j.v.reel, sortie: undefined }); j.cmd.frein = 2; j.pas(1 / 60, 61);
  assert.equal(j.v.fin.ok, true); assert.equal(j.v.fin.valide, false);
});
test('suspendu : il reste en hauteur, et le décor ne saute pas', () => {
  const j = toucher(750, {}, 2, 'arcade', 20), { v } = j, h = v.h; j.pas(1 / 60, 61); assert.ok(v.deb > .8, `deb ${v.deb}`);
  for (let i = 0; i < 90; i++) j.pas(1 / 60, 61); assert.equal(v.h, h); assert.ok(v.deb < .01, `deb ${v.deb}`);
});
test('au treuil après les arbres : debout dès le départ', () => { const j = toucher(750, {}, 2, 'balade', 20); for (let i = 0; i < 90; i++) j.pas(1 / 60, 61); j.treuiller(); assert.equal(j.v.deb, 1); });
/** Mains sous les fesses depuis cette hauteur, sans jamais relâcher, jusqu'au sol. */
function tenir(haut, plus = {}, x = 1200) { const j = creerVol(ix, 'arcade', 4, () => {}); for (let i = -1; i < 7; i++) Object.assign(j.monde.troncon(i), { plumes: [], ballons: [] }); let decroche = null; const debs = []; Object.assign(j.v, { ph: 'vol', x, h: j.monde.sol(x) + haut, v: 27, vs: 9, vsb: 9, b: 1, deb: 1, tl: 10, reel: 60, temps: 10, gonf: 1, ...plus }); j.cmd.frein = 3; for (let i = 0; i < 900 && !j.v.fin; i++) { j.avancer(); if (j.v.dec) { decroche ??= j.v.hdec; if (!j.v.fin) debs.push(j.v.deb); } } return { ...j, decroche, debs }; }
for (const haut of [8, 14, 25, 32]) test(`décroché près du sol, à ${haut} : posé`, () => { const { v, decroche } = tenir(haut); assert.ok(decroche != null && decroche <= haut + 1, 'décroche à ' + decroche); assert.equal(v.fin.ok, true, v.fin.titre); });
for (const haut of [60, 120]) test(`décroché à ${haut} : crash`, () => { const { v, decroche } = tenir(haut); assert.ok(decroche > 33); assert.deepEqual([v.fin.ok, v.fin.titre], [false, 'Décroché trop haut']); });
test('décroché au ras du sol : l’arrondi parfait est gardé', () => assert.match(tenir(8).v.fin.txt, /^Arrondi parfait/));
test('décroché juste au-dessus d’une crête, mais tombé bien plus bas : crash', () => { const { v } = toucher(60, { dec: true, hdec: 20, h0: 200 }, 3); assert.deepEqual([v.fin.ok, v.fin.titre], [false, 'Décroché trop haut']); });
test('décroché près du sol, il reste debout ; décroché haut, il reste assis', () => {
  for (const [haut, debout] of [[25, true], [120, false]]) { const j = tenir(haut, { deb: debout ? 1 : 0 }, 1200); assert.ok(j.debs.length > 5); assert.ok(j.debs.every(d => debout ? d > .9 : d < .1), haut + ' : ' + j.debs.join()); }
});
test('chaque voile a son délai avant de décrocher', () => {
  const delai = voile => { const j = creerVol(ix, 'balade', 4, () => {}, reglage({ voile, sellette: 'assise' })); Object.assign(j.v, { ph: 'vol', x: 900, h: 900, v: 50 }); j.geste(3); while (!j.v.dec) j.avancer(); return j.v.reel; };
  const [toupie, duvet, fusee, albatros] = ['toupie', 'duvet', 'fusee', 'albatros'].map(delai); assert.ok(toupie > duvet + .2 && duvet > fusee + .2 && fusee > albatros, [toupie, duvet, fusee, albatros].join());
});
/** Laisse finir le roulé-boulé. */
const rouler = (x, v, plus = {}) => { const j = toucher(x, { v, ...plus }), de = j.v.x, hs = []; for (let i = 0; i < 180; i++) { j.pas(1 / 60, 61); hs.push(j.v.h - j.monde.sol(j.v.x)); } return { j, de, fait: j.v.x - de, hs }; };
test('posé trop vite : crash en roulé-boulé, plus loin quand il arrive plus vite', () => {
  const lent = rouler(60, 52), vite = rouler(60, 95); for (const { j } of [lent, vite]) assert.deepEqual([j.v.ph, j.v.fin.ok, j.v.fin.titre, j.v.fin.bonus], ['crash', false, 'Trop vite', -.25]);
  assert.ok(lent.fait > 35 && vite.fait > lent.fait + 25, [lent.fait, vite.fait].join()); assert.ok(vite.j.v.roule.tours > lent.j.v.roule.tours && lent.j.v.roule.tours >= 2);
  assert.ok(vite.hs.every(h => h >= -1e-9 && h < 7)); assert.ok(Math.abs(vite.hs.at(-1)) < 1e-9);
});
test('le roulé-boulé suit le sens du vol et ne rallonge pas la distance', () => { const g = rouler(200, 80, { th: Math.PI, max: 200 }); assert.ok(g.fait < -40); const d = rouler(60, 95), km = d.j.v.fin.km; assert.equal(d.j.km(), km); assert.equal(d.j.v.max, d.de); });
test('le roulé-boulé s’arrête au bord du lac', () => { const b = rouler(4850, 100, { th: Math.PI, h: -5 }); assert.ok(b.j.v.roule.bute); assert.ok(b.j.v.x < 4800 && b.j.v.x >= 4500 + 262, 'x ' + b.j.v.x); });
test('freiné, ou sauvé par le secours : pas de roulé-boulé', () => { assert.equal(toucher(60).v.roule, null); assert.equal(toucher(60, { v: 80, secours: 1 }).v.roule, null); });
test('au treuil après un roulé-boulé : il repart normalement', () => { const j = toucher(60, { v: 80 }, 2, 'balade'); for (let i = 0; i < 150; i++) j.pas(1 / 60, 61); j.treuiller(); assert.equal(j.v.roule, null); assert.equal(j.v.ph, 'treuil'); });
