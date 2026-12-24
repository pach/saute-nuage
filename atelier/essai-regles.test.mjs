// Lancer : node --test atelier/essai-regles.test.mjs. Après un changement voulu : node atelier/regles.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { empreinte, bilan, ix } from './regles.mjs'; import { REGLES, rejouer } from '../public/jeu/rejeu.js';
const R = JSON.parse(readFileSync(new URL('./regles.json', import.meta.url)));
test('règles et empreinte à jour', () => { assert.equal(R.regles, REGLES); assert.equal(R.empreinte, empreinte(), 'un fichier de la simulation a changé : lance node atelier/regles.mjs'); });
test('56 vols de référence inchangés', () => { assert.equal(R.vols.length, 56); for (const q of R.vols) assert.deepEqual(bilan(rejouer(ix, q)), q.bilan, `${q.mode} ${q.couple}`); });
