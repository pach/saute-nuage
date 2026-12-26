// Lancer : node --test atelier/essai-poses.test.mjs
import test from 'node:test'; import { readFileSync } from 'node:fs'; import assert from 'node:assert/strict'; import { choisir, vueDe, hauteurCable, suspendre } from '../public/jeu/scene.js';
const pose = (lieu, t, psi = .55) => choisir({ psi, crash: { lieu, t } }, t);
test('au sol : roulé-boulé, puis sur le dos', () => {
  assert.deepEqual([.05, .2, .35].map(t => pose('sol', t)[0]), ['k0', 'k1', 'k2']);
  assert.deepEqual([.5, .8, 1.1].map(t => pose('sol', t)[0]), ['ks0', 'ks1', 'ks0']);
});
test('posé trop vite : il enchaîne les culbutes, puis reste sur le dos', () => {
  const vu = fait => choisir({ psi: .55, crash: { lieu: 'sol', t: 1, roule: { tours: 2, fait } } }, 1); assert.deepEqual([0, .2, .4, .55, .7, .99].map(f => vu(f)[0]), ['k0', 'k1', 'k2', 'k0', 'k1', 'k2']); assert.equal(vu(.2)[2], 'k2'); assert.match(vu(1)[0], /^ks/);
});
test('suspendu, puis dans l’eau', () => { assert.equal(pose('arbres', 1)[0], 'ka0'); assert.equal(pose('cables', 1)[0], 'kc0'); assert.deepEqual([.1, .4].map(t => pose('eau', t)[0]), ['ke0', 'ke1']); });
test('miroir vers la gauche', () => { assert.equal(pose('sol', 1)[1], false); assert.equal(pose('sol', 1, Math.PI - .55)[1], true); });
test('images manquantes', () => { const v = { s12: 'debout', ks0: 'dos' }; assert.equal(vueDe(v, 'ks1'), 'dos'); assert.equal(vueDe(v, 'ka0'), 'debout'); });
test('au câble : l’aile rejoint la ligne dessinée, pylônes à 48 et 252', () => {
  assert.deepEqual([48, 150, 252].map(x => Math.round(hauteurCable(x))), [87, 67, 87]);
  assert.equal(hauteurCable(40), 87); assert.equal(hauteurCable(258), 87);
});
test('suspendu : l’aile descend dans les branches, sans enterrer le pilote', () => {
  const S = 15.5, z = 1.9, sol = 300, p = { sol, z, S, mx: 150 }, haut = sol - 26 * z - 1.25 * S, cime = y => (sol - y + 3.15 * S) / z;
  assert.equal(suspendre('arbres', haut, { ...p, t: 0 }), haut); const y = suspendre('arbres', haut, { ...p, t: 1 });
  assert.ok(cime(y) > 38 && cime(y) < 50, `cime à ${cime(y)}`); assert.ok(y < sol - S);
  assert.equal(suspendre('arbres', sol - 1.5 * S, { ...p, t: 1 }), sol - 1.5 * S); // entré par le côté, déjà bas : il ne remonte pas
  for (const lieu of ['arbres', 'cables']) assert.ok(suspendre(lieu, 200, { ...p, z: .52, S: 10.8, t: 1 }) <= sol - 1.3 * 10.8); // caméra reculée
  assert.equal(suspendre('sol', haut, { ...p, t: 1 }), haut);
});
test('oreilles : la voile se replie, le pilote garde une posture à lui', () => {
  const lire = n => JSON.parse(readFileSync(new URL(`../public/img/${n}.json`, import.meta.url))), voile = lire('voile-duvet'), pil = lire('pilote-classique-assise');
  for (let psi = -3; psi < 6; psi += .05) for (const bank of [-1, -.3, 0, .3, 1]) for (const acc of [0, .6, 1]) for (const deb of [0, .5, 1]) for (const pitch of [-.4, 0, .3]) { const [p, , v] = choisir({ psi, bank, acc, deb, pitch, b: 0, ore: 1 }, 0); assert.ok(pil[p], 'pilote ' + p); assert.ok(voile[v], 'voile ' + v); }
  assert.equal(choisir({ psi: .55, b: 0, ore: 0 }, 0)[2], undefined);
});
test('décrochage : voile en décrochage, pilote debout près du sol et assis plus haut', () => {
  assert.deepEqual(choisir({ psi: .55, stall: true, deb: 1, b: 1 }, 0), ['b3,1,1', false, 'd0']); assert.deepEqual(choisir({ psi: .55, stall: true, deb: 0, b: 1 }, 0), ['d0', false]);
});
test('aile fermée : ses trois images se suivent, et existent', () => {
  const vu = [0, .3, .6].map(t => choisir({ psi: .55, fold: true, b: 0 }, t)[0]); assert.deepEqual(vu, ['f0', 'f1', 'f2']);
  const pil = JSON.parse(readFileSync(new URL('../public/img/pilote-classique-assise.json', import.meta.url))); for (const n of vu) assert.ok(pil[n], n);
});
test('360 : au-delà de 48°, l’image à 60°, des deux côtés ; oreilles faites, non', () => {
  const n = (bank, ore = 0) => choisir({ psi: 0, bank, ore, b: 0 }, 0)[0].split(',')[0]; assert.deepEqual([.3, .62, .9, 1.05, -1.05].map(b => n(b)), ['v1', 'v2', 'v3', 'v3', 'v-3']); assert.equal(n(1.05, 1), 'v1');
});
test('fermeture frontale : elle bascule, puis bat', () => {
  const vu = (t, h = 0) => choisir({ psi: .55, front: { t }, b: 0 }, h); assert.deepEqual([vu(.1), vu(1), vu(1, .3)].map(q => q[2]), ['fr0', 'fr1', 'fr2']); assert.equal(vu(1)[0], 'f0');
});
