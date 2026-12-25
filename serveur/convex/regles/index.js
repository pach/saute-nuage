// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer1 } from './r1/rejeu.js'; import { COUPLES as couples1 } from './r1/ailes.js'; import relief1 from './r1/relief.js';
import { rejouer as rejouer2 } from './r2/rejeu.js'; import { COUPLES as couples2 } from './r2/ailes.js'; import relief2 from './r2/relief.js';
export const ACTUELLE = 2, VERSIONS = {
  1: { rejouer: vol => rejouer1(relief1, vol), COUPLES: couples1 },
  2: { rejouer: vol => rejouer2(relief2, vol), COUPLES: couples2 },
};
