// Les résultats gardés sur le téléphone : les cinq meilleurs vols de chaque couple voile-sellette, dans chaque mode. Aucun affichage.
import { memoire } from './outils.js';
import { REGLES } from './rejeu.js';
import { COUPLES } from './ailes.js';
const CLE = 'resultats', GARDES = 5, MODES = ['arcade', 'balade'];
const objet = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, lisible = r => Number.isFinite(r?.points) && Number.isFinite(r?.metres) && Number.isFinite(r?.temps);
const valeur = (mode, r) => mode === 'arcade' ? r.points : r.metres; // ce qui classe

/** Tout ce qui est abîmé ou inconnu est lu comme vide. Forme : { arcade: { couple: [] }, balade: { couple: [] }, distances: { couple: résultat } }, distances ne servant qu'à l'Arcade. */
function lire() {
  const lu = objet(memoire.lire(CLE, {})), d = { arcade: {}, balade: {}, distances: {} };
  for (const c of COUPLES) { for (const m of MODES) { const l = objet(lu[m])[c], bons = Array.isArray(l) ? l.filter(lisible) : []; if (bons.length) d[m][c] = bons; } const q = objet(lu.distances)[c]; if (lisible(q)) d.distances[c] = q; }
  return d;
}
/** Range un vol fini. place : 1 à 5, ou 0 s'il n'est pas gardé ; à égalité, le premier arrivé reste devant. */
export function noterVol(mode, couple, fin, date = Date.now()) {
  const r = { points: mode === 'arcade' ? fin.total : 0, metres: Math.round(fin.km * 1000), valide: fin.valide, temps: fin.temps, date, couple, regles: REGLES };
  if (fin.lieu === 'orage' || (mode === 'balade' && !fin.valide) || !valeur(mode, r)) return { place: 0, record: false };
  const d = lire(), l = d[mode][couple] ??= [], n = l.filter(q => valeur(mode, q) >= valeur(mode, r)).length, loin = mode === 'arcade' && r.valide && r.metres > (d.distances[couple]?.metres ?? 0);
  if (n < GARDES) { l.splice(n, 0, r); l.length = Math.min(l.length, GARDES); } if (loin) d.distances[couple] = r; if (n < GARDES || loin) memoire.ecrire(CLE, d);
  return { place: n < GARDES ? n + 1 : 0, record: n === 0 };
}
const choisis = (o, couple) => couple === '*' ? Object.values(o).flat() : [o[couple] ?? []].flat();
/** Du meilleur au moins bon ; couple '*' : toutes ailes confondues. */
export const meilleurs = (mode, couple) => choisis(lire()[mode], couple).sort((a, b) => valeur(mode, b) - valeur(mode, a) || a.date - b.date);
/** Le plus long vol validé : en Arcade, ce n'est pas forcément celui du meilleur score. */
export const meilleureDistance = (mode, couple) => mode === 'arcade' ? choisis(lire().distances, couple).sort((a, b) => b.metres - a.metres || a.date - b.date)[0] ?? null : meilleurs(mode, couple)[0] ?? null;
export function couplesVoles() { const d = lire(); return COUPLES.filter(c => d.arcade[c] || d.balade[c]); }
/** Le record d'avant les classements par couple : on ne sait pas avec quelle aile. Il n'est plus jamais écrit. */
export function ancienRecord() {
  const r = objet(memoire.lire('records', null)), n = (m, k) => { const v = objet(r[m])[k]; return Number.isFinite(v) && v > 0 ? v : 0; }, a = { arcade: { total: n('arcade', 'total'), km: n('arcade', 'km') }, balade: { temps: n('balade', 'temps'), km: n('balade', 'km') } };
  return a.arcade.total || a.balade.km ? a : null;
}
