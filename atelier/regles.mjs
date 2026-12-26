// Vols de référence : ils prouvent que la simulation n'a pas bougé. Après un changement voulu : node atelier/regles.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { isDeepStrictEqual } from 'node:util';
import { REGLES, PAS_MAXI, coder, decoder, rejouer } from '../public/jeu/rejeu.js'; import { creerVol, LIMITE } from '../public/jeu/vol.js'; import { COUPLES, reglage } from '../public/jeu/ailes.js'; import { volRobot, volFou } from './robot.mjs'; import { bilan } from './bilan.mjs';
const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8'), FICHIER = new URL('./regles.json', import.meta.url);
export const ix = JSON.parse(lire('../public/img/index.json'));
export { bilan };
/** Change dès qu'un fichier de la simulation ou le relief change. */
export function empreinte() { const h = createHash('sha256'); for (const f of ['calcul', 'outils', 'gabarit', 'ailes', 'monde', 'vol', 'rejeu']) h.update(lire(`../public/jeu/${f}.js`)); return h.update(JSON.stringify([ix.TR, ix.CL, ix.sols, ix.montagne])).digest('hex'); }
/** Ce que les vols de référence doivent montrer, tous réunis. */
export const SITUATIONS = ['Wingover', 'Ressource', 'Spirale', 'Au nuage', 'Vol de pente', 'Rase-mottes', 'Au ras des câbles', 'Sous les câbles', 'Crête frôlée', 'Plume d’or', 'plume', 'dorée', 'bulle', 'vent', 'aimant', 'secours', 'eclaircie', 'or',
  'secours ouvert', 'orage', 'brise', 'decroche', 'ferme', 'ferme frontale', 'ferme rouleaux', 'engage', 'abattee', 'oreilles', 'aile passée devant', 'Avalé par l’orage', 'Dans les arbres', 'Dans les câbles', 'À l’eau !', 'Terrain impossible', 'Contre la pente', 'Décroché trop haut', 'Trop vite', 'Trop dur', 'En plein dans la cible !', 'Sur la cible', 'Posé au sommet', 'Bien posé', 'Hors terrain', 'arrondi', '60 minutes'];
/** Range dans vus ce que le vol annonce, puis sa fin. */
const guetter = vus => (quoi, d) => { vus.add(quoi === 'figure' ? d.nom : quoi === 'plume' ? d.or ? 'dorée' : 'plume' : quoi === 'bonus' ? d : quoi === 'secours' ? 'secours ouvert' : quoi === 'fin' ? d.titre : quoi === 'ferme' && d ? 'ferme ' + d : quoi); if (quoi === 'fin' && d.txt.startsWith('Arrondi')) vus.add('arrondi'); };
/** Tout ce qui arrive pendant un vol de référence : figures, ramassages, incidents, fin. */
export function temoins({ mode, graine, couple, gestes }) {
  const vus = new Set(), [voile, sellette] = couple.split('+'), l = decoder(gestes), j = creerVol(ix, mode, graine, guetter(vus), reglage({ voile, sellette })); let i = 0;
  while (!j.v.fin && j.v.reel < LIMITE && j.n < PAS_MAXI) { while (i < l.length && l[i][0] <= j.n) j.geste(l[i++][1]); j.avancer(); if (j.v.ph === 'rate') vus.add('aile passée devant'); }
  if (!j.v.fin && j.v.reel >= LIMITE) vus.add('60 minutes'); return vus;
}
/** Le serveur refait les vols avec sa copie de ces fichiers : un vol de référence ne montre pas tout, donc toute modification demande un nouveau numéro. identique : le constructeur affirme n'avoir changé que l'écriture. Rend '' ou la raison du refus. */
export function permis(ancien, regles, nouvelle, changes, identique = false) {
  if (ancien.regles !== regles) return ''; if (changes) return `${changes} vols différents. Le vol a changé : augmente REGLES dans rejeu.js`;
  return ancien.empreinte === nouvelle || identique ? '' : 'La simulation a changé : augmente REGLES dans rejeu.js. Si seule l’écriture du code a changé : node atelier/regles.mjs --identique';
}
const MODES = ['arcade', 'balade'], noter = (mode, graine, couple, j) => ({ mode, graine, couple, gestes: coder(j.journal), bilan: bilan(j) });
function fabriquer() {
  if (existsSync(FICHIER)) { const a = JSON.parse(readFileSync(FICHIER)), refus = permis(a, REGLES, empreinte(), a.vols.filter(q => !isDeepStrictEqual(bilan(rejouer(ix, q)), q.bilan)).length, process.argv.includes('--identique')); if (refus) { console.error(refus); process.exit(1); } }
  const vols = MODES.flatMap(mode => COUPLES.map((couple, i) => { const graine = 1 + i * 137; return noter(mode, graine, couple, volRobot(ix, mode, graine, couple, mode === 'arcade' ? 80 : 150)); })), vus = new Set();
  const manque = () => SITUATIONS.filter(e => !vus.has(e)), garder = (mode, graine, couple, j) => { const q = noter(mode, graine, couple, j); vols.push(q); temoins(q).forEach(e => vus.add(e)); };
  /** Essaie n graines et garde les vols qui montrent du nouveau ; s'arrête quand but est vu, ou quand tout l'est. */
  const chercher = (n, but, voler) => { for (let i = 0; i < n && (but ? !vus.has(but) : manque().length); i++) { const t = new Set(), mode = i % 2 ? 'balade' : 'arcade', couple = COUPLES[(i >> 1) % COUPLES.length], j = voler(i, mode, couple, guetter(t)); if (j.vol.v.fin && [...t].some(e => !vus.has(e))) garder(mode, j.graine, couple, j.vol); } };
  const fou = (depart, options) => (i, mode, couple, dire) => ({ graine: depart + i, vol: volFou(ix, mode, depart + i, couple, options ? 300 : 20 + i % 5 * 15, { ...options, dire }) });
  for (const mode of MODES) COUPLES.forEach((couple, i) => { for (let graine = 5000 + i; ; graine += COUPLES.length) { const j = volFou(ix, mode, graine, couple, 20 + i % 5 * 15); if (j.v.fin) { garder(mode, graine, couple, j); break; } } }); // un vol casse-cou par couple et par mode
  for (let graine = 1; graine < 20 && !vus.has('60 minutes'); graine++) { const j = volFou(ix, 'balade', graine, 'duvet+assise', 60, { patient: true }); if (!j.v.fin && j.km()) garder('balade', graine, 'duvet+assise', j); }
  for (let graine = 1; graine < 200 && !vus.has('Avalé par l’orage'); graine++) { const couple = COUPLES[graine % COUPLES.length], j = volRobot(ix, 'arcade', graine, couple, 500); if (j.v.fin?.lieu === 'orage') garder('arcade', graine, couple, j); }
  chercher(200, 'Sous les câbles', fou(1, { vise: 'cables' })); chercher(200, 'À l’eau !', fou(9000, { vise: 'lac' })); chercher(1500, 'En plein dans la cible !', fou(1, { vise: 'atterro' })); chercher(1500, 'Sur la cible', fou(3000, { vise: 'atterro' })); chercher(1000, '', fou(6000));
  if (manque().length) console.error('Sans témoin : ' + manque().join(', '));
  writeFileSync(FICHIER, JSON.stringify({ regles: REGLES, empreinte: empreinte(), vols }).replaceAll('{"mode"', '\n{"mode"') + '\n'); console.log(`${vols.length} vols, règles ${REGLES}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) fabriquer();
