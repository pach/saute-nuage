// Pilote automatique des essais : décide 3 à 10 fois par seconde de vol, toujours pareil pour une même graine.
import { creerVol } from '../public/jeu/vol.js'; import { reglage } from '../public/jeu/ailes.js'; import { hasard } from '../public/jeu/outils.js';
export function volRobot(ix, mode, graine, couple, duree) {
  const [voile, sellette] = couple.split('+'), j = creerVol(ix, mode, graine, () => {}, reglage({ voile, sellette })), r = hasard(graine + 77), v = j.v; let suite = 0, enroule = false;
  const decider = () => {
    if (v.ph !== 'vol') { j.geste(4); if (v.ph === 'tempo') j.geste(1); if (v.ph === 'course') j.geste(0); return; }
    const haut = v.h - j.monde.sol(v.x), fini = v.reel > duree - 90; j.geste(5);
    if (!fini && v.air?.th > 5 && v.h < 420) { if (!enroule) { j.geste(6); j.geste(1); enroule = true; } return; }
    if (enroule) { j.geste(7); enroule = false; } if (fini && haut > 40) { j.geste(2); return; } const u = r(); j.geste(haut < 40 ? 2 : haut < 90 ? 1 : u < .15 ? 3 : u < .5 ? 1 : 0);
    if (Math.cos(v.th) < 0 && v.cible == null) { j.geste(6); j.geste(7); } if (haut > 160 && r() < .3) j.geste(4);
  };
  while (!v.fin && v.reel < duree * 9) { if (j.n >= suite) { suite = j.n + 6 + Math.floor(r() * 14); decider(); } j.avancer(); }
  return j;
}
