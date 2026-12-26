// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer5 } from './r5/rejeu.js'; import { COUPLES as couples5 } from './r5/ailes.js'; import relief5 from './r5/relief.js';
import { rejouer as rejouer6 } from './r6/rejeu.js'; import { COUPLES as couples6 } from './r6/ailes.js'; import relief6 from './r6/relief.js';
export const ACTUELLE = 6, VERSIONS = {
  5: { rejouer: vol => rejouer5(relief5, vol), COUPLES: couples5 },
  6: { rejouer: vol => rejouer6(relief6, vol), COUPLES: couples6 },
};
