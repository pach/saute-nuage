import { test, expect } from 'vitest'; import R from '../../atelier/regles.json'; import { VERSIONS, ACTUELLE } from '../convex/regles/index.js'; import { refaire } from './aide.js';
test('le serveur connaît les règles du jeu', () => { expect(ACTUELLE).toBe(R.regles); expect(Object.keys(VERSIONS).length).toBeLessThanOrEqual(2); });
test('mêmes résultats que le jeu, 1 sur 3', () => refaire(0));
