// Lancer : node --test atelier/essai-regles.test.mjs. Après un changement voulu : node atelier/regles.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { empreinte, bilan, ix, temoins, permis, SITUATIONS } from './regles.mjs'; import { REGLES, rejouer } from '../public/jeu/rejeu.js';
const R = JSON.parse(readFileSync(new URL('./regles.json', import.meta.url)));
test('règles et empreinte à jour', () => { assert.equal(R.regles, REGLES); assert.equal(R.empreinte, empreinte(), 'un fichier de la simulation a changé : lance node atelier/regles.mjs'); });
test('vols de référence inchangés', () => { assert.ok(R.vols.length >= 56); assert.ok(R.vols.every(q => q.graine <= 9999), 'le jeu tire un monde de 1 à 9999'); for (const q of R.vols) assert.deepEqual(bilan(rejouer(ix, q)), q.bilan, `${q.mode} ${q.couple} ${q.graine}`); });
test('chaque situation du vol a son témoin', () => {
  const vus = new Set(R.vols.flatMap(q => [...temoins(q)])); assert.ok(SITUATIONS.length >= 40); assert.deepEqual(SITUATIONS.filter(a => !vus.has(a)), []);
});
test('un vol arrêté à 60 minutes garde sa distance dans le bilan', () => { const q = R.vols.find(q => q.bilan[0] === null); assert.ok(q); assert.ok(q.bilan[2] > 0); });
test('une empreinte changée demande un nouveau numéro de règles', () => {
  const a = { regles: 1, empreinte: 'a' }; assert.equal(permis(a, 1, 'a', 0), ''); assert.equal(permis(a, 2, 'b', 9), ''); assert.match(permis(a, 1, 'b', 0), /REGLES/); assert.match(permis(a, 1, 'b', 3, true), /REGLES/); assert.equal(permis(a, 1, 'b', 0, true), '');
});
