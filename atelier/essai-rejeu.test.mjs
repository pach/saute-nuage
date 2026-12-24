// Un vol refait à partir de ses gestes donne exactement le même résultat. Lancer : node --test atelier/essai-rejeu.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerVol, LIMITE } from '../public/jeu/vol.js'; import { coder, decoder, rejouer, PAS_MAXI } from '../public/jeu/rejeu.js';
import { COUPLES } from '../public/jeu/ailes.js'; import { volRobot } from './robot.mjs';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url))), bilan = j => [j.v.fin, j.v.x, j.v.h, j.n];
test('codage des gestes', () => { const g = [[0, 4], [66, 1], [66, 0], [2000, 6], [2017, 7]]; assert.equal(coder(g), 'E1uBA1hqGhH'); assert.deepEqual(decoder(coder(g)), g); assert.equal(coder([]), ''); assert.deepEqual(decoder(''), []); });
for (const mode of ['arcade', 'balade']) test('rejeu exact, ' + mode, () => COUPLES.forEach((couple, i) => {
  const j = volRobot(ix, mode, 1 + i * 137, couple, mode === 'arcade' ? 80 : 150), vol = { mode, graine: 1 + i * 137, couple, gestes: coder(j.journal) };
  assert.ok(j.v.fin, couple); assert.deepEqual(bilan(rejouer(ix, vol)), bilan(j), couple);
}));
test('un geste sans effet n’est pas noté', () => { const j = creerVol(ix, 'arcade', 4, () => {}); j.geste(0); j.geste(5); j.geste(6); j.geste(7); assert.deepEqual(j.journal, []); j.geste(4); j.geste(4); assert.deepEqual(j.journal, [[0, 4]]); });
test('plus de geste noté après la fin, mais les mains remontent', () => { const j = volRobot(ix, 'arcade', 21, 'martinet+cocon', 80), n = j.journal.length; j.geste(4); j.geste(3); j.geste(5); j.geste(0); assert.equal(j.journal.length, n); assert.deepEqual([j.cmd.acc, j.cmd.frein], [false, 0]); });
test('après un treuil, le journal reste celui du vol compté', () => {
  const j = volRobot(ix, 'balade', 1, 'duvet+assise', 150), vol = { mode: 'balade', graine: 1, couple: 'duvet+assise', gestes: coder(j.journal) }, avant = j.v.fin; j.treuiller(); while (j.v.ph !== 'vol') j.avancer(); j.geste(2); assert.equal(j.cmd.frein, 2);
  assert.equal(coder(j.journal), vol.gestes); assert.deepEqual(rejouer(ix, vol).v.fin, avant);
});
test('la distance s’arrête à 60 minutes de vol', () => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, max: 900, h: 400, v: 60, reel: LIMITE }); j.avancer(); assert.ok(j.v.x > 900); assert.equal(j.v.max, 900); });
test('un vol sans fin s’arrête quand même', () => { const j = rejouer(ix, { mode: 'balade', graine: 4, couple: 'duvet+assise', gestes: '' }); assert.equal(j.n, PAS_MAXI); assert.equal(j.v.fin, null); });
test('le zoom suit la hauteur dans la simulation', () => { const j = creerVol(ix, 'balade', 4, () => {}); Object.assign(j.v, { ph: 'vol', x: 900, h: 400, v: 60 }); for (let i = 0; i < 240; i++) j.avancer(); assert.ok(j.v.zoom < .6, 'zoom ' + j.v.zoom); });
