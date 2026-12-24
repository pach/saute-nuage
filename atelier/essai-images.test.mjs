// Lancer : node --test atelier/essai-images.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const lire = n => JSON.parse(readFileSync(new URL(`../public/img/${n}.json`, import.meta.url))), ix = lire('index');
test('le relief n’a pas bougé', () => { const avant = JSON.parse(execFileSync('git', ['show', 'ddb718e:public/img/index.json'], { cwd: new URL('..', import.meta.url), maxBuffer: 1e8 })); for (const k of ['TR', 'CL', 'sols', 'montagne']) assert.deepEqual(ix[k], avant[k], k); });
const V = ['k0', 'k1', 'k2', 'ks0', 'ka0', 'kc0', 'ke0'];
for (const k in ix.voiles) test('voile ' + k, () => { const v = lire('voile-' + k); for (const p of V) assert.ok(v[p], p); });
for (const k in ix.pilotes) test('pilote ' + k, () => { const v = lire('pilote-' + k); for (const p of [...V, 'ks1', 'ke1']) assert.ok(v[p], p); });
test('fanions', () => { for (const k of ['moi', 'club', 'tous']) for (const r of ['', '-raye']) assert.ok(ix.objets['fanion-' + k + r], k + r); });
