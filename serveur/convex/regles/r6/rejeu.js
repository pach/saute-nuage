// Refait un vol à partir de ses gestes : même monde, même aile, mêmes gestes aux mêmes pas, donc même résultat partout.
import { creerVol, LIMITE } from './vol.js';
import { reglage } from './ailes.js';

/** À augmenter dès qu'un réglage du vol change : voir atelier/regles.mjs. */
export const REGLES = 6;
/** 90 minutes, préparation au sol comprise. */
export const PAS_MAXI = 324000;

/** Chaque geste : l'écart de pas avec le précédent en base 36, rien s'il est nul, puis une lettre de A (0) à K (10). */
export function coder(journal) { let avant = 0, s = ''; for (const [n, c] of journal) { if (n > avant) s += (n - avant).toString(36); s += 'ABCDEFGHIJK'[c]; avant = n; } return s; }
export function decoder(texte) { let n = 0; return [...texte.matchAll(/([0-9a-z]*)([A-K])/g)].map(([, e, c]) => [n += e ? parseInt(e, 36) : 0, c.charCodeAt(0) - 65]); }

/** Rend le vol refait, arrêté à sa fin, à la limite de distance ou au nombre de pas maximal. */
export function rejouer(ix, { mode, graine, couple, gestes }) {
  const [voile, sellette] = couple.split('+'), jeu = creerVol(ix, mode, graine, () => {}, reglage({ voile, sellette })), l = decoder(gestes); let i = 0;
  while (!jeu.v.fin && jeu.v.reel < LIMITE && jeu.n < PAS_MAXI) { while (i < l.length && l[i][0] <= jeu.n) jeu.geste(l[i++][1]); jeu.avancer(); }
  return jeu;
}
