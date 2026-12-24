// Écrit par copier.mjs : ne pas modifier.
import { rejouer as rejouer1 } from './r1/rejeu.js'; import { COUPLES as couples1 } from './r1/ailes.js'; import relief1 from './r1/relief.js';
export const ACTUELLE = 1, VERSIONS = {
  1: { rejouer: vol => rejouer1(relief1, vol), COUPLES: couples1 },
};
