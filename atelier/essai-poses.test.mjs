// Lancer : node --test atelier/essai-poses.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { choisir, vueDe, hauteurCable, suspendre } from '../public/jeu/scene.js';
const pose = (lieu, t, psi = .55) => choisir({ psi, crash: { lieu, t } }, t);
test('au sol : roulé-boulé, puis sur le dos', () => {
  assert.deepEqual([.05, .2, .35].map(t => pose('sol', t)[0]), ['k0', 'k1', 'k2']);
  assert.deepEqual([.5, .8, 1.1].map(t => pose('sol', t)[0]), ['ks0', 'ks1', 'ks0']);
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
