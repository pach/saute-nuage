// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer7 } from './r7/rejeu.js'; import { COUPLES as couples7 } from './r7/ailes.js'; import relief7 from './r7/relief.js';
import { rejouer as rejouer8 } from './r8/rejeu.js'; import { COUPLES as couples8 } from './r8/ailes.js'; import relief8 from './r8/relief.js';
export const ACTUELLE = 8, VERSIONS = {
  7: { rejouer: vol => rejouer7(relief7, vol), COUPLES: couples7 },
  8: { rejouer: vol => rejouer8(relief8, vol), COUPLES: couples8 },
};
