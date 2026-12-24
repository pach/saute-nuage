// Les fanions plantés sur le parcours, à la distance des records. Calculs seulement : le dessin est dans scene.js.
// Repère : { sorte: 'moi' | 'club' | 'tous', pseudo, metres, toutes }, toutes : record toutes ailes confondues.
const LARGE = ['moi', 'club', 'tous'], PROCHE = 30; // du plus petit cercle au plus large ; en mètres, deux records plus proches partagent un mât

function reunir(l) { // l : du plus lointain au plus proche
  const { metres } = l[0], noms = new Map(); for (const q of l) { const s = noms.get(q.pseudo) ?? new Set(); if (q.sorte !== 'moi') s.add(q.sorte); noms.set(q.pseudo, s); }
  return { x: metres * .4, metres, sorte: LARGE.findLast(s => l.some(q => q.sorte === s)), raye: l.every(q => q.toutes), nom: [...noms].map(([p, s]) => [p, ...LARGE.filter(k => s.has(k))].join(' · ')).join(', '), distance: (metres / 1000).toFixed(1).replace('.', ',') + ' km' };
}
/** Le plus lointain attire ceux qui le suivent de près. Rend les fanions du plus proche au plus lointain. */
export function grouper(reperes) {
  const reste = reperes.filter(q => q.metres > 0).sort((a, b) => b.metres - a.metres), l = [];
  while (reste.length) { const loin = reste[0].metres, n = reste.findIndex(q => loin - q.metres >= PROCHE); l.unshift(reunir(reste.splice(0, n < 0 ? reste.length : n))); }
  return l;
}
/** Ceux que le vol vient de dépasser, en unités du monde. */
export const franchis = (fanions, avant, apres) => fanions.filter(f => avant < f.x && apres >= f.x);
export const phrase = f => ({ moi: 'Ton fanion dépassé !', club: 'Fanion du club dépassé !', tous: 'Fanion de tête dépassé !' })[f.sorte];
