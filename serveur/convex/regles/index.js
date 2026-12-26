// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer6 } from './r6/rejeu.js'; import { COUPLES as couples6 } from './r6/ailes.js'; import relief6 from './r6/relief.js';
import { rejouer as rejouer7 } from './r7/rejeu.js'; import { COUPLES as couples7 } from './r7/ailes.js'; import relief7 from './r7/relief.js';
export const ACTUELLE = 7, VERSIONS = {
  6: { rejouer: vol => rejouer6(relief6, vol), COUPLES: couples6 },
  7: { rejouer: vol => rejouer7(relief7, vol), COUPLES: couples7 },
};
