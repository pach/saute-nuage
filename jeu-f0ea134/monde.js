// Le monde : relief, vent de pente, thermiques vivants, plumes et ballons bonus.
import { lerp, mod, clamp, st01, hasard, TAU } from './outils.js';
import { sin, exp } from './calcul.js';

/** Hauteur de la base des nuages, du plus faible au plus fort des thermiques. */
export const PLAFONDS = [285, 505], MODES = {
  arcade: { nom: 'Arcade', tempo: 1.45, vie: 7.5, repos: 11, noyau: 46, orage: 70, rayon: .8 },
  balade: { nom: 'Au gré du vent', tempo: 1.12, vie: 24, repos: 7, noyau: 16, orage: Infinity, rayon: 1.25 },
};
const SOURCES = { champ: [56, 42, 150], pierrier: [72, 38, 160], village: [50, 42, 150] };
export const BONUS = {
  bulle: { nom: 'Bulle d’air chaud', duree: 4 }, vent: { nom: 'Grosse rafale', duree: 5 }, secours: { nom: 'Parachute de secours', duree: 0 },
  aimant: { nom: 'Aimant à plumes', duree: 11 }, eclaircie: { nom: 'Éclaircie', duree: 0 }, or: { nom: 'Plume d’or', duree: 0 },
};

export function creerMonde(ix, regle, graine) {
  const { TR, CL, sols, montagne } = ix, LONG = TR.length * CL;
  const lire = (h, u) => { const i = clamp(Math.floor(u), 0, h.length - 2); return lerp(h[i], h[i + 1], clamp(u - i, 0, 1)); };
  const sol = x => x < 0 ? lire(montagne, (x + 1200) / 4) : lire(sols[Math.floor(mod(x, LONG) / CL)], mod(x, CL) / 3);
  const type = x => x < 0 ? 'montagne' : TR[Math.floor(mod(x, LONG) / CL)][Math.floor(mod(x, CL) / 300)];

  // Le vent, de -1 (vient de la droite, de face) à 1 (vient de la gauche, dans le dos). Il change par périodes et tombe parfois.
  // Il attend que le pilote ait quitté la montagne de départ, pour laisser le temps d'y monter.
  const rv = hasard(graine + 5); let vent = -.85, sens = -1, but = vent, reste = 12 + rv() * 10;
  function souffler(dt, x) { // renvoie -1, 0 ou 1 quand le vent change, sinon null
    vent += clamp(but - vent, -dt * .2, dt * .2); if (x < 0 || (reste -= dt) > 0) return null;
    const choix = [-1, 0, 1].filter(q => q !== sens); sens = choix[Math.floor(rv() * 2)]; but = sens * (.6 + .4 * rv()); reste = 20 + rv() * 18; return sens;
  }

  // Vent de pente, calculé une fois tous les 10 : il remonte ce qui lui fait face
  const PAS = 10, X0 = -1200, N = Math.round((LONG - X0) / PAS), face = new Float32Array(N), crete = new Float32Array(N), creteG = new Float32Array(N); // sommet à gauche ou à droite, selon le vent
  for (let i = 0; i < N; i++) { const x = X0 + i * PAS; let s = 0, m = 0, g = 0; for (let d = -30; d <= 30; d += 10) s += clamp((sol(x + d - 5) - sol(x + d + 5)) / 10, -1.1, 1.1) / 7; for (let d = -260; d <= 20; d += 10) m = Math.max(m, x + d > X0 ? sol(x + d) : 0); face[i] = Math.abs(s) < .12 ? 0 : s; for (let d = -20; d <= 260; d += 10) g = Math.max(g, sol(x + d)); crete[i] = Math.min(m, 300); creteG[i] = Math.min(g, 300); }
  const cran = x => clamp(Math.floor(((x < 0 ? x : mod(x, LONG)) - X0) / PAS), 0, N - 1);
  // Crêtes : le haut de chaque versant assez haut et raide, pour un vent de droite (cote 1) ou de gauche (cote -1)
  const cretes = { 1: [], '-1': [] };
  for (const cote of [1, -1]) for (let i = 0; i < N; i++) {
    if (face[i] * cote <= 0) continue; const de = i; let raideur = 0; while (i < N && face[i] * cote > 0) raideur = Math.max(raideur, face[i++] * cote);
    const x = X0 + (cote > 0 ? de : i - 1) * PAS, h = sol(x), relief = h - sol(X0 + (cote > 0 ? i - 1 : de) * PAS);
    if (relief > 50 && raideur > .4) cretes[cote].push({ x, h, relief, force: Math.min(1, raideur * 1.35), haut: 60 + .8 * Math.min(relief, 120), sillage: 2.2 * Math.min(relief, 120) });
  }
  const versant = () => vent < 0 ? 1 : -1, souffle = () => Math.min(1, Math.abs(vent) * 1.2);
  /** Distance à la crête, comptée face au vent : négative derrière elle. Le relief se répète, sauf la montagne de départ. */
  const amont = (c, x, cote) => { if (c.x < 0) return (x - c.x) * cote; const n = Math.max(0, Math.round((x - c.x) / LONG)); return (x - c.x - n * LONG) * cote; };
  /** Au-dessus d'une crête, l'air qui monte s'étale : axe et demi-largeur du panache, à la hauteur d au-dessus d'elle. */
  const panache = d => ({ axe: 30 * (1 - st01(0, 120, d)), large: 40 + .8 * Math.max(0, d) });
  function auDessus(x, h) { const cote = versant(), libre = st01(18, 48, h - sol(x)); /* au ras du sommet, on peut se poser */ let w = 0; if (!libre) return 0;
    for (const c of cretes[cote]) { const d = h - c.h; if (d < -20 || d > c.haut) continue; const { axe, large } = panache(d), e = (amont(c, x, cote) - axe) / large; if (Math.abs(e) < 3) w = Math.max(w, 30 * c.force * exp(-e * e) * st01(-20, 20, d) * (1 - st01(c.haut * .5, c.haut, d))); } return w * libre * souffle(); }
  /** Air perturbé derrière les crêtes, de 0 à 1 : une nappe qui part du sommet et descend avec le versant. */
  function trouble(x, h) { const cote = versant(); let k = 0; for (const c of cretes[cote]) { const d = -amont(c, x, cote); if (d <= 0 || d >= c.sillage) continue; const bord = c.h + 15 - d * .35; k = Math.max(k, c.force * st01(0, 40, d) * (1 - st01(c.sillage * .6, c.sillage, d)) * (1 - st01(bord - 15, bord + 15, h))); } return k * souffle(); }
  const pente = (x, h) => { const p = versantSeul(x, h), w = auDessus(x, h); return w > 0 ? Math.max(p, w) : p; };
  function versantSeul(x, h) { const i = cran(x), f = vent < 0 ? face[i] : -face[i], fo = Math.min(1, Math.abs(vent) * 1.2); if (!f || fo < .05) return 0; const a = h - sol(x), c = vent < 0 ? crete[i] : creteG[i], k = fo * (1 - st01(c + 25, c + 95, h)) * exp(-Math.max(0, a - 45) / 110); return f > 0 ? Math.min(1, f * 1.35) * 30 * k : Math.max(-1, f) * 7 * k; }

  // Thermiques : endormis, ils naissent quand on approche, vivent, s'épuisent, puis se reposent
  const thermiques = new Map(), visibles = [];
  function thermique(n) { // n : numéro de terrain (300 de large)
    if (n < 0) return null; let q = thermiques.get(n); if (q !== undefined) return q; const s = SOURCES[type(n * 300 + 1)]; if (!s) { thermiques.set(n, null); return null; }
    const r = hasard(graine + n * 31), u = r(); /* vigueur : un thermique fort monte plus haut et porte un plus gros nuage */ q = { n, x: n * 300 + s[2], y0: sol(n * 300 + s[2]), vigueur: u, plafond: lerp(...PLAFONDS, u) + (s[0] - 56) * 1.5, f: s[0] * (.88 + u * .24), r: s[1] * regle.rayon, k: 0, vie: 0, etat: 'dort', att: 0, ph: r() * TAU, w: .5 + r() * .22, alea: r() }; thermiques.set(n, q); return q;
  }
  // le vent couche les thermiques dans son sens et les fait onduler : l'onde monte avec l'air, et s'apaise sous le nuage
  const ONDE = 24, onde = (q, d, h, t) => ONDE * vent * st01(15, 150, d) * (1 - .6 * st01(q.plafond - 100, q.plafond, h)) * sin(d * .028 - t * .9 + q.ph);
  const derive = (q, h, t) => q.x + Math.max(0, h - q.y0) * vent * .34 + onde(q, h - q.y0, h, t) + sin(t * q.w + q.ph) * regle.noyau * clamp(h / 130, .15, 1); // le noyau se promène : il faut le suivre
  function maj(dt, x, t, h = 0) {
    visibles.length = 0; const a = Math.floor((x - 1000) / 300), b = Math.floor((x + 1500) / 300);
    for (let n = Math.max(0, a); n <= b; n++) { const q = thermique(n); if (!q) continue; visibles.push(q); const d = Math.abs(derive(q, h, t) - x);
      if (q.etat === 'dort') { if (d < 620) { q.etat = 'vit'; q.vie = regle.vie * (.85 + q.alea * .4); } }
      else if (q.etat === 'vit') { q.k = Math.min(1, q.k + dt / 1.6); q.vie -= dt * (d < 120 ? 1 : d < 700 ? .12 : .5); if (q.vie <= 0) q.etat = 'meurt'; }
      else if (q.etat === 'meurt') { q.k = Math.max(0, q.k - dt / 2.6); if (!q.k) { q.etat = 'repos'; q.att = regle.repos; } }
      else { q.att -= dt; if (q.att <= 0) q.etat = 'dort'; }
    }
  }
  const air = { th: 0, pente: 0, agit: 0, trouble: 0, remous: 0, source: null };
  function lireAir(x, h, t) {
    let w = 0, ag = 0, src = null, fort = 3; for (const q of visibles) { if (q.k < .02) continue; const d = Math.abs(x - derive(q, h, t)); if (d > 150) continue; const g = q.f * q.k * exp(-(d / q.r) * (d / q.r)) * (1 - st01(q.plafond - 45, q.plafond + 15, h) * .9); w += g; if (g > fort) { fort = g; src = q; } ag = Math.max(ag, (1 - d / 150) * q.k); }
    const a = h - sol(x); w *= lerp(.35, 1, st01(10, 90, a)); const k = type(x); if (k === 'lac' || k === 'foret') w -= 3.5;
    air.th = w; air.pente = pente(x, h); air.trouble = trouble(x, h); air.agit = Math.max(ag, air.trouble); air.source = src;
    air.remous = air.trouble * (11 * sin(x * .06 + h * .05 - t * 2.3) - 5) * lerp(.25, 1, st01(8, 50, a)); // les rouleaux secouent, et rabattent en moyenne
    return air;
  }

  // Plumes et ballons, posés par tronçon de 900 : toujours les mêmes pour une même graine
  const troncons = new Map();
  function troncon(i) {
    let o = troncons.get(i); if (o) return o; o = { plumes: [], ballons: [] }; troncons.set(i, o); const r = hasard(graine * 3 + i * 101 + 7), x0 = i * CL, p = (x, h, or = false) => o.plumes.push({ x, h: Math.max(h, sol(x) + 11), or, pris: false });
    if (i === -1) { for (let k = 0; k < 7; k++) p(-400 + k * 34, 262 - k * 13); return o; } if (i < -1) return o;
    TR[mod(i, TR.length)].forEach((k, n) => { const x = x0 + n * 300;
      if (k === 'crete' || k === 'falaise') { const c = k === 'crete' ? 205 : 150; for (let q = 0; q < 6; q++) p(x + c + q * 13, sol(x + c + q * 13) + 26 + (5 - q) * 5); p(x + (k === 'crete' ? 176 : 130), sol(x + 176) + 34, true); }
      else if (k === 'prairie' && r() < .75) for (let q = 0; q < 8; q++) p(x + 30 + q * 30, sol(x + 30 + q * 30) + 13); // rase-mottes
      else if (k === 'cables') { p(x + 125, sol(x + 125) + 112, true); p(x + 150, sol(x + 150) + 110, true); p(x + 175, sol(x + 175) + 112, true); }
      else if (SOURCES[k]) { const c = x + SOURCES[k][2], pas = (thermique(i * TR[0].length + n).plafond - 196) / 6; for (let q = 0; q < 7; q++) p(c + sin(q * 1.5) * 24 + q * 2, 130 + q * pas); }
      else if (r() < .7) { const haut = 150 + r() * 90; for (let q = 0; q < 10; q++) { const v = q / 9; p(x + 10 + v * 300, haut - sin(v * Math.PI) * 88 + v * 12); } } // plongée puis ressource
    });
    const sortes = regle.orage === Infinity ? ['bulle', 'vent', 'aimant', 'or', 'or'] : ['bulle', 'vent', 'secours', 'aimant', 'eclaircie', 'or'];
    for (let q = 0; q < (r() < .45 ? 2 : 1); q++) { const x = x0 + 130 + r() * 660; o.ballons.push({ sorte: sortes[Math.floor(r() * sortes.length)], x, h: Math.max(sol(x) + 45, 90 + r() * 230), ph: r() * TAU, pris: false }); }
    return o;
  }
  /** Première zone posable à partir de x, pour le treuil. */
  return { sol, type, TR, CL, LONG, maj, lireAir, pente, trouble, panache, derive, souffler, get vent() { return vent; }, visibles, troncon, thermique, get mesurePente() { return { face, crete, X0, PAS }; }, get cretes() { return cretes[versant()]; } };
}
