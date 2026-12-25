// Relie les pas fixes de la simulation aux images de l'écran, quel que soit leur rythme : l'image glisse entre les deux derniers pas.
import { PAS } from './vol.js';
import { lerp } from './outils.js';
const GLISSE = ['x', 'h', 'th', 'bank', 'tang', 'zd', 'zoom', 'b', 'acc', 'ore', 'deb', 'om', 'run', 'gonf', 'dep', 'tl', 'orage'];

/** vue : l'état à dessiner, toujours le même objet ; t : l'heure à dessiner. */
export function creerHorloge(jeu) {
  const vue = {}, avant = {}; let reste = 0;
  const retenir = () => { for (const k of GLISSE) avant[k] = jeu.v[k]; };
  function montrer() {
    const v = jeu.v, u = reste / PAS; Object.assign(vue, v); if (Math.abs(v.x - avant.x) > 20 || Math.abs(v.th - avant.th) > 1) return; // remise en place : pas de glissement
    for (const k of GLISSE) if (avant[k] != null && v[k] != null && !(k === 'tl' && v.tl < avant.tl)) vue[k] = lerp(avant[k], v[k], u); // tl repart de zéro à chaque phase
  }
  /** Avance de s secondes, un dixième au plus, et rend le nombre de pas faits. */
  function avancer(s) { let n = 0; reste += Math.min(.1, s); while (reste >= PAS) { retenir(); jeu.avancer(); reste -= PAS; n++; } montrer(); return n; }
  /** Après une remise en place : l'image rejoint tout de suite la simulation. */
  function caler() { reste = 0; retenir(); montrer(); }
  caler(); return { vue, get t() { return (jeu.n - 1) * PAS + reste; }, avancer, caler };
}
