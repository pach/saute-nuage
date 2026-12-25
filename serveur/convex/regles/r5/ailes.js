// Les voiles et les sellettes : ce qui change le vol. Aucun affichage, aucune mémoire : la simulation doit pouvoir tourner seule.
/** Voiles et sellettes. v : vitesse, chute : taux de chute, tour : chute en virage, vire : vivacité, res : ressource, marge : temps avant décrochage. notes : ce que voit le joueur, sur 5. */
export const AILES = {
  duvet: { nom: 'Duvet', txt: 'Douce et tolérante, elle pardonne presque tout.', prix: 0, v: 1, chute: 1, tour: 1, vire: 1, res: 1, marge: 1, notes: [1, 3, 1, 2] },
  toupie: { nom: 'Toupie', txt: 'Ronde et vive : elle visse les petits thermiques et décroche tard.', prix: 120, v: .95, chute: 1, tour: .4, vire: 1.3, res: 1, marge: 1.3, notes: [1, 5, 1, 2] },
  choucas: { nom: 'Choucas', txt: 'Longue et fine : elle plane loin, mais tourne large.', prix: 280, v: 1.03, chute: .8, tour: 1, vire: .85, res: 1, marge: .85, notes: [3, 2, 2, 2] },
  fusee: { nom: 'Fusée', txt: 'Rapide, de grandes ressources. Elle décroche plus tôt.', prix: 450, v: 1.16, chute: 1.08, tour: 1.1, vire: 1.05, res: 1.35, marge: .65, notes: [1, 3, 4, 5] },
  martinet: { nom: 'Martinet', txt: 'Bouts relevés, vive et rapide : bonne partout.', prix: 800, v: 1.12, chute: .84, tour: .8, vire: 1.1, res: 1.2, marge: .75, notes: [3, 4, 3, 4] },
  fregate: { nom: 'Frégate', txt: 'Très allongée. Elle plane sans fin, mais vire en paquebot.', prix: 1300, v: 1.06, chute: .7, tour: 1, vire: .75, res: 1.1, marge: .7, notes: [4, 1, 2, 3] },
  albatros: { nom: 'Albatros', txt: 'La reine : plané et vitesse, mais elle décroche d’un rien.', prix: 2500, v: 1.18, chute: .64, tour: .85, vire: .88, res: 1.25, marge: .55, notes: [5, 2, 5, 4] },
};
export const SELLETTES = {
  assise: { nom: 'Assise', txt: 'Confortable, jambes au vent.', prix: 0, v: 1, chute: 1, tour: 1, vire: 1, res: 1, marge: 1, notes: [2, 3, 2, 2] },
  ficelle: { nom: 'Ficelle', txt: 'Presque rien sous les fesses : légère et très vive.', prix: 90, v: .98, chute: .97, tour: .8, vire: 1.14, res: 1, marge: 1, notes: [2, 5, 2, 2] },
  cocon: { nom: 'Cocon', txt: 'Jambes au chaud dans le fourreau : plus loin, plus vite.', prix: 350, v: 1.1, chute: .9, tour: 1, vire: .96, res: 1.05, marge: 1, notes: [4, 3, 4, 3] },
  obus: { nom: 'Cocon caréné', txt: 'Allongé derrière une pointe de course : l’air ne te voit plus.', prix: 1100, v: 1.18, chute: .84, tour: 1, vire: .9, res: 1.12, marge: .95, notes: [5, 2, 5, 4] },
};
/** Comportement en vol : la voile et la sellette se multiplient. */
export const reglage = p => Object.fromEntries(['v', 'chute', 'tour', 'vire', 'res', 'marge'].map(k => [k, AILES[p.voile][k] * SELLETTES[p.sellette][k]]));
/** Un couple est une voile et une sellette ; la couleur et le pilote ne changent rien au vol. */
export const coupleDe = p => p.voile + '+' + p.sellette;
export const COUPLES = Object.keys(AILES).flatMap(voile => Object.keys(SELLETTES).map(sellette => coupleDe({ voile, sellette })));
