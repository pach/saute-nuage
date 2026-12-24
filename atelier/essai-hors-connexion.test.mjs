// Lancer : node --test atelier/essai-hors-connexion.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
test('tous les fichiers du jeu sont dans la réserve', () => { const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), l = sw.match(/\.\.\.\[([^\]]+)\]\.map\(n => `jeu/)[1].match(/[\w-]+/g).sort(); assert.deepEqual(l, readdirSync(new URL('../public/jeu', import.meta.url)).map(f => f.replace('.js', '')).sort()); });
