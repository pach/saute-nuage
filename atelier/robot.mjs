// Pilote automatique des essais : décide 3 à 10 fois par seconde de vol, toujours pareil pour une même graine.
import { creerVol } from '../public/jeu/vol.js'; import { reglage } from '../public/jeu/ailes.js'; import { hasard } from '../public/jeu/outils.js';
export function volRobot(ix, mode, graine, couple, duree) {
  const [voile, sellette] = couple.split('+'), j = creerVol(ix, mode, graine, () => {}, reglage({ voile, sellette })), r = hasard(graine + 77), v = j.v; let suite = 0, enroule = false;
  const decider = () => {
    if (v.ph !== 'vol') { j.geste(4); if (v.ph === 'tempo') j.geste(1); if (v.ph === 'course') j.geste(0); return; }
    const haut = v.h - j.monde.sol(v.x), fini = v.reel > duree - 90; j.geste(5);
    if (!fini && v.air?.th > 5 && v.h < 420) { if (!enroule) { j.geste(6); j.geste(1); enroule = true; } return; }
    if (enroule) { j.geste(7); enroule = false; } if (fini && haut > 40) { j.geste(2); return; } const u = r(); j.geste(haut < 40 ? 2 : haut < 90 ? 1 : u < .15 ? 3 : u < .5 ? 1 : 0);
    if (Math.cos(v.th) < 0 && v.cible == null) { j.geste(6); j.geste(7); } if (haut > 160 && r() < .3) j.geste(r() < .5 ? 4 : 8);
  };
  while (!v.fin && v.reel < duree * 9) { if (j.n >= suite) { suite = j.n + 6 + Math.floor(r() * 14); decider(); } j.avancer(); }
  return j;
}
/** Pilote casse-cou : enchaîne au hasard, mais toujours pareil pour une même graine, toutes les manœuvres du jeu. vise : descend en tournant au-dessus du premier terrain de cette sorte. patient : longe la montagne de départ presque une heure, puis part voler. */
export function volFou(ix, mode, graine, couple, duree, { patient = false, vise = '', dire = () => {} } = {}) {
  const [voile, sellette] = couple.split('+'), j = creerVol(ix, mode, graine, dire, reglage({ voile, sellette })), r = hasard(graine * 13 + 5), v = j.v, file = []; let attente = 0, rate = r() < .2, final = 0, piege = false;
  const faire = (...l) => file.push(...l), s = n => Math.round(n * 60), entre = (a, b) => s(a + r() * (b - a)); // une file de [geste, pas à attendre ensuite]
  const demi = () => faire([6, 6], [7, s(.4)]);
  const manoeuvres = [
    () => faire([0, entre(.5, 2.5)]), () => faire([1, entre(.5, 2)]),
    () => faire([0, 0], [r() < .5 ? 4 : 8, entre(1, 4)], [5, 0], [2, entre(.4, 1)], [0, s(.5)]), // accélérer, puis ressource
    () => faire([2, 0], [6, entre(4, 7)], [7, 0], [0, s(.5)]), // spirale
    () => faire([1, 0], [6, 6], [7, s(.9)], [6, 6], [7, s(1.2)]), // wingover
    () => faire([r() < .5 ? 2 : 0, 0], [6, entre(5, 8)], ...(r() < .4 ? [[1, s(2)]] : []), [7, 0], [0, s(.6)], [r() < .5 ? 1 : 0, s(1.5)]), // 360, sortie douce ou brutale, retenue ou non
    () => faire([3, entre(.6, 2)], [0, s(1.2)]), // décrochage
    () => faire([0, 0], [9, entre(1, 4)], ...(r() < .5 ? [[8, entre(1, 2)], [5, 0]] : []), [10, s(.5)]), // oreilles, parfois accélérées
  ];
  function decider() {
    if (v.ph !== 'vol') { if (v.ph === 'tempo') { if (rate) { rate = false; attente = s(2.5); return; } j.geste(1); } j.geste(4); attente = v.ph === 'course' ? 1 : 6; return; }
    const alt = v.h - j.monde.sol(v.x), gauche = Math.cos(v.th) < 0, th = v.air?.th ?? 0, pente = v.air?.pente ?? 0; j.geste(5);
    if (patient && v.reel < 3575) { j.geste(1); if (v.cible == null && (gauche ? v.x < -330 : v.x > -290)) demi(); else attente = 6; return; }
    if (piege || vise && (vise === 'cables' ? j.monde.type(v.x + 90) === vise && v.x > 0 : j.monde.type(v.x) === vise && Math.abs(((v.x % 300) + 300) % 300 - 165) < 40)) {
      piege = true; const bas = vise === 'cables' ? 56 : 32; if (alt > bas) { j.geste(alt > 60 ? 1 : 2); j.geste(6); } else { j.geste(7); j.geste(vise === 'cables' ? 1 : alt < 14 && r() < .5 ? 3 : 2); if (gauche && v.cible == null) demi(); } attente = 4; return;
    }
    if (v.reel > duree && !patient && !vise) { // retour au sol : vers la cible si elle est à portée
      if (gauche && v.cible == null) { demi(); return; } const d = 165 - ((v.x % 300) + 300) % 300, cible = j.monde.type(v.x) === 'atterro';
      if (!final) final = 1 + r() * 4; if (alt < 14 && final > 3) j.geste(3); else j.geste(cible && d > 5 && alt < 60 ? (d > alt * 2.2 ? 0 : 2) : alt < 45 ? (final < 1.4 ? 0 : 2) : final > 4 ? 0 : 2); attente = 4; return;
    }
    if (th > 5 && v.h < 520 && r() < .8) { faire([1, 0], [6, entre(1.5, 3)]); if (r() < .3) faire([7, s(.6)]); return; } if (j.cmd.tourne) { faire([7, s(.3)]); return; }
    if (pente > 5 && v.h < 330 && r() < .5) { faire([1, entre(.4, 1.2)]); demi(); return; } if (gauche && r() < .6) { demi(); return; }
    if (alt < 24 && v.x > 0) { faire(r() < .7 ? [1, 12] : [0, 12]); if (r() < .3) faire([2, 20], [0, 0]); return; }
    if (vise) { faire([1, 20]); return; }
    manoeuvres[Math.floor(r() * manoeuvres.length)]();
  }
  while (!v.fin && v.reel < Math.max(duree * 6, patient ? 3600 : 0)) { if (attente > 0) attente--; else if (file.length) { const [g, n] = file.shift(); j.geste(g); attente = n; } else decider(); j.avancer(); }
  return j;
}
