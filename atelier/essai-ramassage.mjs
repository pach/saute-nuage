// Essai du ramassage : ce que le dessin du pilote touche doit être pris. Lancer : node atelier/essai-ramassage.mjs
import { readFileSync } from 'node:fs';
import { creerVol } from '../public/jeu/vol.js';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url)));
let rates = 0;
/** Place un objet à (dx, dy) pixels du bassin dessiné (dy vers le haut) et dit s'il est pris. S et pied : voir scene.js. */
function pris(genre, zoom, S, pied, dx, dy, th = 0) {
  const { v, monde, pas } = creerVol(ix, 'balade', 4, () => {}); const alt = zoom < 1 ? 300 : 40;
  Object.assign(v, { ph: 'vol', x: 1000, h: monde.sol(1000) + alt, v: 40, th, zoom, deb: 0 });
  for (let i = 0; i < 4; i++) Object.assign(monde.troncon(i), { plumes: [], ballons: [] });
  const o = { x: v.x + dx / zoom, h: v.h + (pied + dy) / zoom, pris: false, sorte: 'or', ph: 0 };
  monde.troncon(1)[genre].push(o); pas(.001, 0); return o.pris;
}
const essai = (nom, vu, voulu) => { if (vu !== voulu) rates++; console.log(vu === voulu ? 'ok   ' : 'RATÉ ', nom); };
for (const [vue, z, S] of [['de loin', .52, 10.8], ['de près', 1.9, 15.5]]) {
  const pied = 1.25 * S, rb = 25 * (.5 * z + .5), rp = 11 * (.42 * z + .42);
  for (const [g, r] of [['ballons', rb], ['plumes', rp]]) {
    essai(`${vue}, ${g} : la tête touche`, pris(g, z, S, pied, 0, 2 * S + r * .8), true);
    essai(`${vue}, ${g} : les pieds touchent`, pris(g, z, S, pied, 1.2 * S, -1.1 * S - r * .8), true);
    essai(`${vue}, ${g} : les pieds touchent, vers la gauche`, pris(g, z, S, pied, -1.2 * S, -1.1 * S - r * .8, Math.PI), true);
    essai(`${vue}, ${g} : nettement au-dessus`, pris(g, z, S, pied, 0, 2 * S + r + 14), false);
    essai(`${vue}, ${g} : nettement au-dessous`, pris(g, z, S, pied, 0, -1.3 * S - r - 14), false);
    essai(`${vue}, ${g} : nettement devant`, pris(g, z, S, pied, 2.6 * S + r + 14, 0), false);
  }
}
console.log(rates ? `${rates} essais ratés` : 'Tout est bon'); process.exit(rates ? 1 : 0);
