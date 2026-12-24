// Regroupement et passage des fanions. Lancer : node --test atelier/essai-fanions.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { grouper, franchis, phrase } from '../public/jeu/fanions.js';
const q = (sorte, pseudo, metres, toutes = false) => ({ sorte, pseudo, metres, toutes }), voir = l => grouper(l).map(f => [f.nom, f.distance, f.sorte, f.raye]);
test('un fanion à sa distance', () => { const [f] = grouper([q('moi', 'Moi', 3100)]); assert.equal(f.x, 1240); assert.deepEqual(voir([q('moi', 'Moi', 3100)]), [['Moi', '3,1 km', 'moi', false]]); });
test('même record pour mon couple et toutes ailes : un seul, uni', () => assert.deepEqual(voir([q('moi', 'Moi', 3100), q('moi', 'Moi', 3100, true)]), [['Moi', '3,1 km', 'moi', false]]));
test('toutes ailes seul : rayé', () => assert.deepEqual(voir([q('moi', 'Moi', 3100), q('moi', 'Moi', 6000, true)]).map(f => f[3]), [false, true]));
test('mentions réunies', () => assert.deepEqual(voir([q('club', 'Léa', 6400), q('tous', 'Léa', 6400)]), [['Léa · club · tous', '6,4 km', 'tous', false]]));
test('moins de 30 m : un mât, à la distance la plus longue', () => { assert.deepEqual(voir([q('moi', 'Moi', 6380), q('club', 'Léa', 6400)]), [['Léa · club, Moi', '6,4 km', 'club', false]]); assert.equal(grouper([q('moi', 'Moi', 6370), q('club', 'Léa', 6400)]).length, 2); });
test('pas de record, pas de fanion', () => assert.deepEqual(grouper([q('moi', 'Moi', 0)]), []));
test('franchi une seule fois, vers l’avant', () => { const f = grouper([q('moi', 'Moi', 1000)]); assert.equal(franchis(f, 399, 400).length, 1); assert.equal(franchis(f, 400, 401).length, 0); });
test('jamais le mot record en vol', () => { for (const sorte of ['moi', 'club', 'tous']) assert.ok(!/record/i.test(phrase({ sorte }))); });
