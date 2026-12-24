// Textes de fin de vol et d'accueil. Lancer : node --test atelier/essai-records.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
const { libelleAtterrissage, libelleRecord } = await import('../public/jeu/interface.js');
test('libellés', () => {
  assert.equal(libelleAtterrissage({ bonus: .25, lieu: '' }), '+25 %'); assert.equal(libelleAtterrissage({ bonus: 0, lieu: '' }), 'hors terrain');
  assert.equal(libelleAtterrissage({ bonus: -.25, lieu: 'sol' }), 'crash, −25 %'); assert.equal(libelleAtterrissage({ bonus: -1, lieu: 'orage' }), 'vol perdu');
});
test('accueil : pas de « 0,0 km » quand seul le score compte', () => { assert.equal(libelleRecord({ total: 1500, km: 0 }), 'Record 1500 points'); assert.equal(libelleRecord({ total: 1500, km: 5 }), 'Record 1500 points, 5,0 km'); });
