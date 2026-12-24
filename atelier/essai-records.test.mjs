// Lancer : node --test atelier/essai-records.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
const boite = new Map(); globalThis.localStorage = { getItem: k => boite.get(k) ?? null, setItem: (k, v) => boite.set(k, v) };
const { noterRecord, records, libelleAtterrissage, libelleRecord } = await import('../public/jeu/interface.js');
const depart = () => boite.set('saute-nuage.records', JSON.stringify({ arcade: { total: 1000, km: 5 }, balade: { temps: 60, km: 5 } }));
const fin = p => ({ total: 0, km: 9, temps: 300, valide: true, ...p });
test('crash en Arcade : score gardé, distance refusée', () => { depart(); assert.equal(noterRecord('arcade', fin({ total: 1500, valide: false })), true); assert.deepEqual(records().arcade, { total: 1500, km: 5 }); });
test('orage : rien ne change', () => { depart(); assert.equal(noterRecord('arcade', fin({ valide: false })), false); assert.deepEqual(records().arcade, { total: 1000, km: 5 }); });
test('posé : score et distance', () => { depart(); noterRecord('arcade', fin({ total: 1500 })); assert.deepEqual(records().arcade, { total: 1500, km: 9 }); });
test('balade ratée ou au treuil : rien ne change', () => { depart(); assert.equal(noterRecord('balade', fin({ valide: false })), false); assert.deepEqual(records().balade, { temps: 60, km: 5 }); });
test('balade posée : distance et temps', () => { depart(); assert.equal(noterRecord('balade', fin()), true); assert.deepEqual(records().balade, { temps: 300, km: 9 }); });
test('libellés', () => {
  assert.equal(libelleAtterrissage({ bonus: .25, lieu: '' }), '+25 %'); assert.equal(libelleAtterrissage({ bonus: 0, lieu: '' }), 'hors terrain');
  assert.equal(libelleAtterrissage({ bonus: -.25, lieu: 'sol' }), 'crash, −25 %'); assert.equal(libelleAtterrissage({ bonus: -1, lieu: 'orage' }), 'vol perdu');
});
test('accueil : pas de « 0,0 km » quand seul le score compte', () => { assert.equal(libelleRecord({ total: 1500, km: 0 }), 'Record 1500 points'); assert.equal(libelleRecord({ total: 1500, km: 5 }), 'Record 1500 points, 5,0 km'); });
