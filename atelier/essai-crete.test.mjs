// Vent sur les crêtes : porteur et de plus en plus large au-dessus, perturbé derrière. Lancer : node --test atelier/essai-crete.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerMonde, MODES } from '../public/jeu/monde.js'; import { creerVol } from '../public/jeu/vol.js';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url))), neuf = () => creerMonde(ix, MODES.balade, 4);
/** Laisse tourner le vent jusqu'à ce qu'il souffle dans le sens voulu. */
const venter = (m, sens) => { for (let i = 0; i < 60000 && !(m.vent * sens > .55); i++) m.souffler(1 / 60, 10); assert.ok(m.vent * sens > .55); return m; };
/** Largeur d'un seul tenant où l'aile monte, à la hauteur d au-dessus de la crête. */
const largeur = (m, c, d) => { let n = 0, max = 0; for (let x = c.x - 200; x <= c.x + 200; x += 2) max = Math.max(max, n = m.pente(x, c.h + d) > 12 ? n + 2 : 0); return max; };
for (const sens of [-1, 1]) {
  const m = venter(neuf(), sens), amont = -sens, l = m.cretes.filter(c => c.x > 300), nom = sens < 0 ? 'vent de droite' : 'vent de gauche';
  test(`${nom} : chaque relief a sa crête`, () => { const t = new Set(l.map(c => m.type(c.x))); for (const k of ['crete', 'pierrier', 'neve']) assert.ok(t.has(k), k); });
  test(`${nom} : la zone porteuse s’élargit au-dessus de la crête`, () => { for (const c of l.filter(c => c.force > .9)) { const [a, b, d] = [20, 50, 75].map(h => largeur(m, c, h)); assert.ok(a > 60 && b > a && d > b, `${c.x} : ${a}, ${b}, ${d}`); } });
  test(`${nom} : elle s’éteint en haut`, () => { for (const c of l) assert.ok(m.pente(c.x, c.h + c.haut + 5) < 3); });
  test(`${nom} : perturbé derrière, calme devant et bien au-dessus`, () => { for (const c of l) { const x = c.x - amont * 60; assert.ok(m.trouble(x, c.h - 30) > .4, String(c.x)); assert.equal(m.trouble(x, c.h + 60), 0); } const c = l.find(c => m.type(c.x) === 'crete' && c.x > 5000); assert.equal(m.trouble(c.x + amont * 60, c.h - 30), 0); });
  test(`${nom} : les rouleaux secouent et rabattent`, () => { const c = l[0], w = []; for (let t = 0; t < 30; t += .1) w.push(m.lireAir(c.x - amont * 70, c.h - 20, t).remous); assert.ok(Math.max(...w) > 1 && Math.min(...w) < -6); assert.ok(w.reduce((a, b) => a + b) / w.length < -2); });
  test(`${nom} : au ras du sommet, on peut toujours se poser`, () => { for (const c of l) assert.ok(m.pente(c.x - amont * 10, m.sol(c.x - amont * 10) + 20) < 8); });
}
test('vent tombé : ni ascendance ni rouleaux', () => { const m = neuf(); for (let i = 0; i < 60000 && Math.abs(m.vent) > .01; i++) m.souffler(1 / 60, 10); for (let x = 1500; x < 2100; x += 20) { assert.ok(m.pente(x, 150) < 1); assert.ok(m.trouble(x, 90) < .05); } });
test('le relief se répète au tour suivant, sans ombre avant le premier', () => { const m = neuf(); assert.equal(m.pente(1700, 190), m.pente(1700 + m.LONG, 190)); assert.equal(venter(m, 1).trouble(60, 40), 0); });
