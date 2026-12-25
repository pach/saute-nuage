// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer3 } from './r3/rejeu.js'; import { COUPLES as couples3 } from './r3/ailes.js'; import relief3 from './r3/relief.js';
import { rejouer as rejouer4 } from './r4/rejeu.js'; import { COUPLES as couples4 } from './r4/ailes.js'; import relief4 from './r4/relief.js';
export const ACTUELLE = 4, VERSIONS = {
  3: { rejouer: vol => rejouer3(relief3, vol), COUPLES: couples3 },
  4: { rejouer: vol => rejouer4(relief4, vol), COUPLES: couples4 },
};
