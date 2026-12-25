// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer4 } from './r4/rejeu.js'; import { COUPLES as couples4 } from './r4/ailes.js'; import relief4 from './r4/relief.js';
import { rejouer as rejouer5 } from './r5/rejeu.js'; import { COUPLES as couples5 } from './r5/ailes.js'; import relief5 from './r5/relief.js';
export const ACTUELLE = 5, VERSIONS = {
  4: { rejouer: vol => rejouer4(relief4, vol), COUPLES: couples4 },
  5: { rejouer: vol => rejouer5(relief5, vol), COUPLES: couples5 },
};
