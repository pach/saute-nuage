// Le hangar : ce qui s'achète avec les plumes, ce qu'on possède, et la mise en couleurs des voiles.
import { memoire, clamp } from './outils.js';

/** Voiles. v : vitesse, chute : taux de chute, tour : chute en virage, vire : vivacité, res : ressource, marge : temps avant décrochage. notes : ce que voit le joueur, sur 5. */
export const AILES = {
  duvet: { nom: 'Duvet', txt: 'Douce et tolérante, elle pardonne presque tout.', prix: 0, v: 1, chute: 1, tour: 1, vire: 1, res: 1, marge: 1, notes: [3, 3, 3, 3] },
  toupie: { nom: 'Toupie', txt: 'Ronde et vive : elle visse les petits thermiques.', prix: 120, v: .95, chute: 1, tour: .4, vire: 1.3, res: 1, marge: 1.15, notes: [3, 5, 2, 3] },
  choucas: { nom: 'Choucas', txt: 'Longue et fine : elle plane loin, mais tourne large.', prix: 220, v: 1.03, chute: .8, tour: 1, vire: .85, res: 1, marge: .9, notes: [5, 2, 3, 3] },
  fusee: { nom: 'Fusée', txt: 'Rapide, de grandes ressources. Elle décroche plus tôt.', prix: 320, v: 1.16, chute: 1.08, tour: 1.1, vire: 1.05, res: 1.35, marge: .75, notes: [3, 3, 5, 5] },
};
export const NOTES = ['Plané', 'Virage', 'Vitesse', 'Ressource'];
/** Couleurs : principale et son ombre, seconde et son ombre. Les images sont dessinées en lagon et corail. */
export const COULEURS = {
  lagon: { nom: 'Lagon et corail', prix: 0, c: ['#2fd3c3', '#0f6a72', '#ff7459', '#a83638'] },
  framboise: { nom: 'Framboise et nuit', prix: 30, c: ['#f0407c', '#861a4c', '#3f57bd', '#232f70'] },
  agrume: { nom: 'Orange et canard', prix: 30, c: ['#f7892b', '#b04a18', '#12868c', '#0b4a56'] },
  citron: { nom: 'Citron et violet', prix: 40, c: ['#e3e23a', '#97961f', '#6a43a3', '#3a2265'] },
  cerise: { nom: 'Cerise et neige', prix: 40, c: ['#d8323c', '#7c1a2c', '#fbf6ea', '#a9a3ba'] },
  encre: { nom: 'Encre et or', prix: 60, c: ['#33447c', '#1a2148', '#ffc63e', '#b87418'] },
};
export const PILOTES = {
  classique: { nom: 'Camille', txt: 'Casque blanc et veste corail, l’allure des beaux jours.', prix: 0 },
  barbu: { nom: 'Barberousse', txt: 'Barbe au vent et casque à pompon.', prix: 50 },
  epoque: { nom: 'Pionnier', txt: 'Cuir, écharpe rouge et nostalgie.', prix: 80 },
  vache: { nom: 'Marguerite', txt: 'Elle regardait passer les parapentes. Elle a sauté le pas.', prix: 120 },
  cosmo: { nom: 'Cosmonaute', txt: 'Le plafond ? Quel plafond ?', prix: 180 },
};
export const RAYONS = { voile: AILES, couleur: COULEURS, pilote: PILOTES }, BASE = { voile: 'duvet', couleur: 'lagon', pilote: 'classique' };

// ---- la bourse
const lu = memoire.lire('hangar', {}), sac = { plumes: Math.max(0, Math.floor(+lu?.plumes || 0)), a: {}, porte: {} };
for (const r in RAYONS) { sac.a[r] = [...new Set([BASE[r], ...(Array.isArray(lu?.a?.[r]) ? lu.a[r] : [])])].filter(k => Object.hasOwn(RAYONS[r], k)); sac.porte[r] = sac.a[r].includes(lu?.porte?.[r]) ? lu.porte[r] : BASE[r]; }
const garder = () => memoire.ecrire('hangar', sac);
export const plumes = () => sac.plumes, porte = () => ({ ...sac.porte }), possede = (r, k) => sac.a[r].includes(k);
export function gagner(n) { if (n > 0) { sac.plumes += n; garder(); } }
export function porter(r, k) { if (!possede(r, k)) return false; sac.porte[r] = k; garder(); return true; }
export function acheter(r, k) { const p = RAYONS[r][k].prix; if (possede(r, k) || sac.plumes < p) return false; sac.plumes -= p; sac.a[r].push(k); sac.porte[r] = k; garder(); return true; }

// ---- couleurs : chaque teinte d'origine est remplacée, le trait de crayon et le blanc restent
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), clair = c => c[0] * .3 + c[1] * .59 + c[2] * .11, vif = c => Math.max(...c) - Math.min(...c);
export function teindre(e, couleur) {
  if (couleur === 'lagon') return e; const D = COULEURS.lagon.c.map(rvb), N = COULEURS[couleur].c.map(rvb), ecart = new Int16Array(3 << 18);
  for (let i = 0; i < 1 << 18; i++) {
    const p = [i >> 12, i >> 6 & 63, i & 63].map(v => v * 255 / 63), k = Math.min(p[1], p[2]) > p[0] ? 0 : p[0] > p[1] && p[0] >= p[2] ? 2 : -1; if (k < 0) continue;
    const t = clamp((clair(D[k]) - clair(p)) / (clair(D[k]) - clair(D[k + 1])), 0, 1), o = D[k].map((v, n) => v + (D[k + 1][n] - v) * t), f = clamp((vif(p) / vif(o) - .15) / .55, 0, 1);
    for (let n = 0; n < 3; n++) ecart[i * 3 + n] = (N[k][n] + (N[k + 1][n] - N[k][n]) * t - o[n]) * f;
  }
  const x = e.getContext('2d', { willReadFrequently: true }), im = x.getImageData(0, 0, e.width, e.height), d = im.data; // d borne lui-même entre 0 et 255
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const q = ((d[i] >> 2) << 12 | (d[i + 1] >> 2) << 6 | d[i + 2] >> 2) * 3; d[i] += ecart[q]; d[i + 1] += ecart[q + 1]; d[i + 2] += ecart[q + 2]; }
  x.putImageData(im, 0, 0); return e;
}
