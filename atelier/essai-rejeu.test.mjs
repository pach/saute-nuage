// Un vol refait à partir de ses gestes donne exactement le même résultat. Lancer : node --test atelier/essai-rejeu.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerVol, LIMITE, PAS } from '../public/jeu/vol.js'; import { coder, decoder, rejouer, PAS_MAXI } from '../public/jeu/rejeu.js';
import { creerHorloge } from '../public/jeu/horloge.js'; import { COUPLES, reglage } from '../public/jeu/ailes.js'; import { volRobot } from './robot.mjs';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url))), bilan = j => [j.v.fin, j.v.x, j.v.h, j.n];
test('codage des gestes', () => { const g = [[0, 4], [66, 1], [66, 0], [2000, 6], [2017, 7], [2017, 8], [2018, 9], [2018, 10]]; assert.equal(coder(g), 'E1uBA1hqGhHI1JK'); assert.deepEqual(decoder(coder(g)), g); assert.equal(coder([]), ''); assert.deepEqual(decoder(''), []); });
for (const mode of ['arcade', 'balade']) test('rejeu exact, ' + mode, () => COUPLES.forEach((couple, i) => {
  const j = volRobot(ix, mode, 1 + i * 137, couple, mode === 'arcade' ? 80 : 150), vol = { mode, graine: 1 + i * 137, couple, gestes: coder(j.journal) };
  assert.ok(j.v.fin, couple); assert.deepEqual(bilan(rejouer(ix, vol)), bilan(j), couple);
}));
test('un geste sans effet n’est pas noté', () => { const j = creerVol(ix, 'arcade', 4, () => {}); j.geste(0); j.geste(5); j.geste(6); j.geste(7); assert.deepEqual(j.journal, []); j.geste(4); j.geste(4); assert.deepEqual(j.journal, [[0, 4]]); });
test('deux barreaux : le premier accélère et fait chuter moins que le deuxième', () => {
  const essai = c => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, h: 2000, v: 64 }); j.avancer(); j.geste(c); for (let i = 0; i < 300; i++) j.avancer(); return j; }, [repos, un, deux] = [5, 4, 8].map(essai);
  assert.ok(repos.v.v + 10 < un.v.v && un.v.v + 10 < deux.v.v, [repos.v.v, un.v.v, deux.v.v].join()); assert.ok(repos.v.vsb < un.v.vsb && un.v.vsb < deux.v.vsb, [repos.v.vsb, un.v.vsb, deux.v.vsb].join());
  deux.geste(4); assert.equal(deux.cmd.acc, 1); deux.geste(5); assert.equal(deux.cmd.acc, 0); assert.deepEqual(deux.journal.map(q => q[1]), [8, 4, 5]);
});
const haut = () => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, h: 2000, v: 64 }); j.avancer(); return j; }, pas = (j, n) => { while (n--) j.avancer(); return j; };
test('oreilles : plus de chute, un peu moins de vitesse, et tout revient en les rouvrant', () => {
  const nu = pas(haut(), 300), o = haut(); o.geste(9); pas(o, 300); assert.ok(o.v.vsb > nu.v.vsb + 8, [o.v.vsb, nu.v.vsb].join()); assert.ok(o.v.v < nu.v.v - 3); const acc = haut(); acc.geste(9); acc.geste(8); pas(acc, 300); assert.ok(acc.v.vsb > o.v.vsb + 8);
  o.geste(10); pas(o, 300); assert.ok(o.v.ore < .01 && Math.abs(o.v.v - 64) < 1 && o.v.vsb < 12, [o.v.v, o.v.vsb].join()); /* l'air n'est pas le même ailleurs : pas de comparaison au centième */ assert.deepEqual(o.journal.map(q => q[1]), [9, 10]);
});
for (const cran of [1, 2, 3]) test(`oreilles faites : le frein au cran ${cran} ne fait rien, et n’est pas noté`, () => {
  const o = pas(haut(), 0), nu = haut(); for (const j of [o, nu]) j.geste(9); o.geste(cran); for (const j of [o, nu]) pas(j, 120);
  assert.deepEqual([o.cmd.frein, o.cmd.oreilles, o.v.dec], [0, true, false]); assert.deepEqual([o.v.x, o.v.h, o.v.b], [nu.v.x, nu.v.h, nu.v.b]); assert.deepEqual(o.journal, nu.journal);
  o.geste(10); o.geste(cran); assert.deepEqual([o.cmd.oreilles, o.cmd.frein], [false, cran]);
});
for (const cran of [1, 2, 3]) test(`frein déjà au cran ${cran} : prendre les oreilles remonte les mains`, () => { const j = haut(); j.geste(cran); pas(j, 20); j.geste(9); assert.deepEqual([j.cmd.frein, j.cmd.oreilles], [0, true]); pas(j, 120); assert.ok(j.v.b < .01 && j.v.ore > .95 && !j.v.dec); });
test('oreilles : le vol se rejoue à l’identique, freins essayés pendant et après', () => {
  const j = creerVol(ix, 'balade', 4, () => {}, reglage({ voile: 'duvet', sellette: 'assise' })); j.geste(4); while (j.v.ph !== 'vol') { if (j.v.ph === 'tempo') j.geste(1); j.avancer(); }
  for (const [g, n] of [[5, 30], [2, 20], [9, 30], [3, 40], [0, 5], [1, 20], [10, 0], [1, 30], [0, 0]]) { j.geste(g); pas(j, n); } while (!j.v.fin && j.n < 20000) j.avancer(); assert.ok(j.v.fin); assert.deepEqual(bilan(rejouer(ix, { mode: 'balade', graine: 4, couple: 'duvet+assise', gestes: coder(j.journal) })), bilan(j));
});
test('oreilles impossibles au sol, et aile fermée ou décrochée', () => {
  const sol = creerVol(ix, 'balade', 4, () => {}); sol.geste(9); sol.geste(10); assert.deepEqual(sol.journal, []);
  for (const etat of [{ ferme: 1.4 }, { dec: true, h0: 2000, hdec: 100 }]) { const j = haut(); j.geste(1); Object.assign(j.v, etat); j.geste(9); assert.deepEqual([j.cmd.oreilles, j.cmd.frein], [false, 1]); }
});
test('une fermeture rouvre les oreilles et rend les freins', () => { const j = haut(); j.geste(9); pas(j, 30); Object.assign(j.v, { ferme: 1.4, front: true, tfront: 0, repris: 0, demi: false }); pas(j, 1); assert.equal(j.cmd.oreilles, false); j.geste(1); assert.equal(j.cmd.frein, 1); });
test('plus de geste noté après la fin, mais les mains remontent', () => { const j = volRobot(ix, 'arcade', 21, 'martinet+cocon', 80), n = j.journal.length; j.geste(4); j.geste(3); j.geste(5); j.geste(0); assert.equal(j.journal.length, n); assert.deepEqual([j.cmd.acc, j.cmd.frein], [0, 0]); });
test('après un treuil, le journal reste celui du vol compté', () => {
  const j = volRobot(ix, 'balade', 1, 'duvet+assise', 150), vol = { mode: 'balade', graine: 1, couple: 'duvet+assise', gestes: coder(j.journal) }, avant = j.v.fin; j.treuiller(); while (j.v.ph !== 'vol') j.avancer(); j.geste(2); assert.equal(j.cmd.frein, 2);
  assert.equal(coder(j.journal), vol.gestes); assert.deepEqual(rejouer(ix, vol).v.fin, avant);
});
test('la distance s’arrête à 60 minutes de vol', () => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, max: 900, h: 400, v: 60, reel: LIMITE }); j.avancer(); assert.ok(j.v.x > 900); assert.equal(j.v.max, 900); });
test('un vol sans fin s’arrête quand même', () => { const j = rejouer(ix, { mode: 'balade', graine: 4, couple: 'duvet+assise', gestes: '' }); assert.equal(j.n, PAS_MAXI); assert.equal(j.v.fin, null); });
test('le zoom suit la hauteur dans la simulation', () => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, h: 400, v: 60 }); for (let i = 0; i < 240; i++) j.avancer(); assert.ok(j.v.zoom < .6, 'zoom ' + j.v.zoom); });
for (const ips of [30, 45, 60, 120, 144]) test(`même vol à ${ips} images par seconde`, () => {
  const [voile, sellette] = ['martinet', 'cocon'], ref = volRobot(ix, 'arcade', 21, 'martinet+cocon', 80), j = creerVol(ix, 'arcade', 21, () => {}, reglage({ voile, sellette })), pas = j.avancer; let i = 0;
  j.avancer = () => { while (ref.journal[i]?.[0] <= j.n) j.geste(ref.journal[i++][1]); pas(); };
  const h = creerHorloge(j); for (let k = 0; !j.v.fin; k++) h.avancer((1 + .3 * Math.sin(k)) / ips); assert.deepEqual(j.v.fin, ref.v.fin);
});
test('entre deux pas, l’image glisse sans à-coup', () => {
  const j = creerVol(ix, 'balade', 4, () => {}), h = creerHorloge(j); Object.assign(j.v, { ph: 'vol', x: 500, h: 300, v: 60 }); h.caler(); h.avancer(PAS * 1.5); const a = h.vue.x; h.avancer(PAS * .25); const b = h.vue.x; h.avancer(PAS * .25);
  assert.ok(a < b && b < h.vue.x && h.vue.x <= j.v.x); assert.ok(Math.abs((b - a) - (h.vue.x - b)) < .01);
});
test('une longue absence ne rattrape pas plus d’un dixième de seconde', () => { const j = creerVol(ix, 'balade', 4, () => {}); assert.ok(creerHorloge(j).avancer(5) <= 6); });
test('l’heure dessinée suit les pas', () => { const j = creerVol(ix, 'balade', 4, () => {}), h = creerHorloge(j); h.avancer(PAS * 3.5); assert.equal(j.n, 3); assert.ok(Math.abs(h.t - PAS * 2.5) < 1e-9); });
test('au choc, l’image ne mélange pas le temps du vol et celui du crash', () => {
  const j = creerVol(ix, 'balade', 4, () => {}), h = creerHorloge(j); Object.assign(j.v, { ph: 'vol', x: 750, h: j.monde.sol(750) + 20, v: 20, tl: 100, orage: null }); h.caler(); h.avancer(PAS * 1.5); assert.equal(j.v.ph, 'crash'); assert.equal(h.vue.ph, 'crash'); assert.ok(h.vue.tl < .1, 'tl ' + h.vue.tl); assert.equal(h.vue.orage, null);
});
test('une remise en place ne glisse pas', () => {
  const j = creerVol(ix, 'balade', 4, () => {}), h = creerHorloge(j), pas = j.avancer; j.avancer = () => { pas(); j.v.x += 300; }; h.avancer(PAS * 1.5); assert.equal(h.vue.x, j.v.x);
});
