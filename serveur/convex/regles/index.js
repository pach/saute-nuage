// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer2 } from './r2/rejeu.js'; import { COUPLES as couples2 } from './r2/ailes.js'; import relief2 from './r2/relief.js';
import { rejouer as rejouer3 } from './r3/rejeu.js'; import { COUPLES as couples3 } from './r3/ailes.js'; import relief3 from './r3/relief.js';
export const ACTUELLE = 3, VERSIONS = {
  2: { rejouer: vol => rejouer2(relief2, vol), COUPLES: couples2 },
  3: { rejouer: vol => rejouer3(relief3, vol), COUPLES: couples3 },
};
