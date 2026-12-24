// Vols de référence : ils prouvent que la simulation n'a pas bougé. Après un changement voulu : node atelier/regles.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { isDeepStrictEqual } from 'node:util';
import { REGLES, coder, rejouer } from '../public/jeu/rejeu.js'; import { COUPLES } from '../public/jeu/ailes.js'; import { volRobot } from './robot.mjs';
const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8'), FICHIER = new URL('./regles.json', import.meta.url);
export const ix = JSON.parse(lire('../public/img/index.json'));
export const bilan = ({ v: { fin }, n }) => fin ? [fin.titre, fin.total, fin.km, fin.valide, n] : [null, 0, 0, false, n];
/** Change dès qu'un fichier de la simulation ou le relief change. */
export function empreinte() { const h = createHash('sha256'); for (const f of ['calcul', 'outils', 'gabarit', 'ailes', 'monde', 'vol', 'rejeu']) h.update(lire(`../public/jeu/${f}.js`)); return h.update(JSON.stringify([ix.TR, ix.CL, ix.sols, ix.montagne])).digest('hex'); }
function fabriquer() {
  if (existsSync(FICHIER)) { const a = JSON.parse(readFileSync(FICHIER)), change = a.vols.filter(q => !isDeepStrictEqual(bilan(rejouer(ix, q)), q.bilan)).length; if (change && a.regles === REGLES) { console.error(`${change} vols différents. Le vol a changé : augmente REGLES dans rejeu.js`); process.exit(1); } }
  const vols = ['arcade', 'balade'].flatMap(mode => COUPLES.map((couple, i) => { const graine = 1 + i * 137, j = volRobot(ix, mode, graine, couple, mode === 'arcade' ? 80 : 150); return { mode, graine, couple, gestes: coder(j.journal), bilan: bilan(j) }; }));
  writeFileSync(FICHIER, JSON.stringify({ regles: REGLES, empreinte: empreinte(), vols }).replaceAll('{"mode"', '\n{"mode"') + '\n'); console.log(`${vols.length} vols, règles ${REGLES}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) fabriquer();
