import { test, expect } from 'vitest'; import { api } from '../convex/_generated/api.js'; import { serveur } from './aide.js'; import { REGLES } from '../../public/jeu/rejeu.js';
test('le serveur dit quelles règles il connaît, celles du jeu comprises', async () => { const l = await serveur().query(api.etat.regles, {}); expect(l).toEqual([1, 2]); expect(l).toContain(REGLES); });
