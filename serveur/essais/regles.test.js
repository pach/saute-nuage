import { test, expect } from 'vitest'; import R from '../../atelier/regles.json'; import { VERSIONS, ACTUELLE } from '../convex/regles/index.js'; import { bilan } from '../../atelier/bilan.mjs';
test('le serveur connaît les règles du jeu', () => { expect(ACTUELLE).toBe(R.regles); expect(Object.keys(VERSIONS).length).toBeLessThanOrEqual(2); });
test('mêmes résultats que le jeu', () => { for (const { bilan: attendu, ...vol } of R.vols) expect(bilan(VERSIONS[ACTUELLE].rejouer(vol)), `${vol.mode} ${vol.couple} ${vol.graine}`).toEqual(attendu); });
