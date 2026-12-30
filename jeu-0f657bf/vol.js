// Le vol : pilotage, énergie, figures, bonus et fin de partie. Aucun affichage ici.
import { lerp, mod, clamp, st01, PI } from './outils.js';
import { sin, cos, hypot, puissance } from './calcul.js';
import { creerMonde, BONUS, MODES } from './monde.js';
import { pilote, touche, zoomVers } from './gabarit.js';

/** Un pas de simulation, en secondes : toujours le même, quel que soit l'écran. LIMITE : secondes de vol comptées dans la distance. */
export const PAS = 1 / 60, LIMITE = 3600;
/** Les quatre crans de frein : profondeur, vitesse de virage. */
export const CRANS = [
  { nom: 'Bras hauts', b: 0, om: 1.55 }, { nom: 'Poids des mains', b: .3, om: 2.05 },
  { nom: 'Mousquetons', b: .65, om: 2.75 }, { nom: 'Sous les fesses', b: 1, om: 3 },
];
/** L'accélérateur : lâché, premier barreau, deuxième barreau. */
export const BARREAUX = [0, .6, 1];
/** Oreilles faites : chute ajoutée, vitesse et virage gardés. */
const OREILLES = { chute: 12, v: .9, vire: .75 };
/** 360 : un tour avant que l'aile commence à s'engager, puis ce qu'il ajoute une fois engagé à fond. Sortie : fin de la ressource et de l'abattée, en secondes ; sous MIN, rien à payer ; au-dessus de FORT, l'aile fait une fermeture frontale bras hauts. */
const SPIRALE = { avant: 2 * PI, porte: 10, tour: .5, v: 1.55, chute: 30, bank: 1.05, ressource: 1.3, abattee: 2.9, elan: .7, MIN: .2, FORT: .5 };
const GRAV = 82, HISSE = 215, RAS = 16, HOMME = 33; // RAS : assez bas pour un arrondi parfait, décroché ou non ; HOMME : taille du pilote debout, un décrochage plus bas se pose bien
/** Roulé-boulé : sa durée en secondes ; le pilote roule d'autant plus loin, et fait d'autant plus de tours, qu'il arrive vite. */
export const ROULADE = 1.9;
const CRASH = -.25; // un crash coûte un quart du score, et la distance

const NEUTRE = { v: 1, chute: 1, tour: 1, vire: 1, res: 1, marge: 1 };

/** aile : caractéristiques de la voile et de la sellette portées (voir hangar.js). */
export function creerVol(ix, mode, graine, dire, aile = NEUTRE) {
  const regle = MODES[mode], arcade = mode === 'arcade', m = creerMonde(ix, regle, graine), sol = m.sol;
  const cmd = { frein: 0, acc: 0, tourne: false, oreilles: false };
  const v = {
    ph: 'attente', mode, x: -610, h: 0, v: 0, vs: 0, vsb: 7, res: 0, tang: 0, th: 0, om: 0, bank: 0, b: 0, acc: 0, ore: 0, spi: 0, sort360: null, arme: true, gonf: 0, dep: 0, run: 0, sens: 1, cible: null, appui: 0,
    temps: 0, reel: 0, tl: 0, max: 0, dec: false, tdec: 0, rel: 0, ferme: 0, front: false, tfront: 0, repris: 0, demi: false, tacc: 0, troul: 0, deb: 1, msg: '', fin: null, orage: null, avale: false, zd: 0, air: null,
    pts: 0, combo: 1, comboT: 0, plumes: 0, figures: 0, bulle: 0, vent: 0, aimant: 0, secours: 0, sauf: 0, roule: null, hisse: null, remorque: false, gainPente: 0, tPente: 0,
    zoom: 1.9, // la caméra le lit : le pilote dessiné occupe plus de place dans le monde quand elle recule
  };
  v.h = sol(v.x);
  const suivi = { ras: 0, rasOk: false, ress: 0, vite: 0, tours: 0, demi: -9, plafond: null, passe: null, enroule: 0, spire: 0 };

  // ---- points
  const deja = [];
  function plus(nom, pts, compte = true) {
    if (compte) { const n = deja.filter(q => q === nom).length; pts *= Math.max(.1, puissance(.5, n)); deja.push(nom); if (deja.length > 5) deja.shift(); } // la même figure en boucle rapporte de moins en moins
    if (compte) { v.combo = v.comboT > 0 ? Math.min(5, v.combo + 1) : 1; v.figures++; } v.comboT = 6; const g = Math.round(pts * v.combo); v.pts += g; dire('figure', { nom, pts: g, combo: v.combo });
  }
  const km = () => Math.max(0, v.max) / 400, distance = () => Math.round(km() * 100);

  /** lieu : où l'on s'écrase (sol, arbres, cables, eau, orage), vide si le vol est posé. */
  function finir(ok, titre, txt, bonus = ok ? 0 : CRASH, lieu = ok ? '' : 'sol') {
    if (!ok && v.ph === 'vol' && !v.avale && v.secours) { v.secours = 0; v.sauf = 2.5; v.dec = false; v.ferme = 0; v.spi = 0; v.sort360 = null; suivi.spire = 0; v.tdec = 0; v.h = Math.max(v.h, sol(v.x) + 4); v.vsb = -95; v.vs = -95; v.v = 55; cmd.frein = 0; dire('secours', titre); return; }
    cmd.oreilles = false; const total = Math.round((distance() + v.pts) * Math.max(0, 1 + bonus)); v.ph = ok ? 'pose' : 'crash'; v.tl = 0; v.fin = { ok, titre, txt, bonus, lieu, valide: ok && !v.remorque, km: km(), distance: distance(), pts: v.pts, plumes: v.plumes, figures: v.figures, total, temps: v.reel }; dire('fin', v.fin);
  }

  function orage(dt) {
    if (v.temps < regle.orage) return; if (v.orage == null) { v.orage = v.x - 1000; dire('orage'); }
    const n = v.temps - regle.orage; v.orage = Math.max(v.orage + Math.min(125, 42 + n * .55) * dt, v.x - 1000); const d = v.x - v.orage;
    if (d < 30 && !v.avale) { v.avale = true; finir(false, 'Avalé par l’orage', 'Pose-toi avant qu’il ne te rattrape.', -1, 'orage'); }
  }

  // ---- bouton tourner : appui bref = demi-tour, appui tenu = on enroule
  function presser() { if (v.ph !== 'vol' || cmd.tourne) return; cmd.tourne = true; v.appui = 0; v.sens = -v.sens; v.depart = Math.round(v.th / PI) * PI; v.cible = null; }
  function lacher() {
    if (!cmd.tourne) return; cmd.tourne = false; if (v.ph !== 'vol') return;
    if (v.spi > SPIRALE.MIN) v.sort360 = { t: 0, f: v.spi, nu: 0, dit: false }; v.spi = 0; suivi.spire = 0;
    if (v.appui < .3) { v.cible = v.depart + v.sens * PI; if (v.temps - suivi.demi < 2.4) { plus('Wingover', 40); suivi.demi = -9; } else suivi.demi = v.temps; }
    else v.cible = Math.round((v.th + v.sens * .45) / PI) * PI;
  }

  function ramasser(dt) {
    const i = Math.floor(v.x / m.CL), port = v.aimant > 0 ? 130 : 0, corps = pilote(v.zoom, v.deb).pied / v.zoom;
    for (let k = i - 1; k <= i + 1; k++) { const o = m.troncon(k);
      for (const p of o.plumes) { if (p.pris) continue; const dx = v.x - p.x, dy = v.h + corps - p.h, d = hypot(dx, dy); if (touche(v, p.x - v.x, p.h - v.h, false)) { p.pris = true; v.plumes += p.or ? 5 : 1; v.comboT = Math.max(v.comboT, 3.5); const g = (p.or ? 40 : 5) * v.combo; v.pts += g; dire('plume', { or: p.or, pts: g }); } else if (d < port) { const s = Math.min(1, dt * 7); p.x += dx * s; p.h += dy * s; } }
      for (const b of o.ballons) if (!b.pris && touche(v, b.x - v.x, b.h - v.h, true)) { b.pris = true; prendre(b.sorte); }
    }
  }
  function prendre(s) {
    const d = BONUS[s].duree, deja = s === 'secours' && v.secours; if (s === 'bulle') v.bulle = d; else if (s === 'vent') v.vent = d; else if (s === 'aimant') v.aimant = d; else if (s === 'secours') v.secours = 1;
    else if (s === 'eclaircie') { if (v.orage != null) v.orage -= 650; else v.temps = Math.max(0, v.temps - 15); } else { v.plumes += 5; plus('Plume d’or', 100, false); } dire('bonus', deja ? 'secours-deja' : s);
  }

  function figures(dt, alt, a, vx) {
    if (v.comboT > 0 && (v.comboT -= dt) <= 0) v.combo = 1;
    // rase-mottes
    if (alt > 1.5 && alt < 21 && Math.abs(vx) > 38 && v.x > 0 && m.type(v.x) !== 'cables') { suivi.ras += dt; if (!suivi.rasOk && suivi.ras > .8) { suivi.rasOk = true; plus('Rase-mottes', 25); } else if (suivi.rasOk) { v.comboT = Math.max(v.comboT, 2); v.pts += dt * 22 * v.combo; } } else { suivi.ras = 0; suivi.rasOk = false; }
    // ressource : la hauteur regagnée par la vitesse seule
    suivi.vite = v.v > 86 * aile.v ? 2 : Math.max(0, suivi.vite - dt); if (v.res > 9) suivi.ress += v.res * dt; else { if (suivi.ress > 15 && suivi.vite > 0 && v.reel - (suivi.dr ?? -9) > 3) { suivi.dr = v.reel; plus('Ressource', Math.min(80, suivi.ress * 2)); } if (v.res < 3) suivi.ress = 0; }
    // spirale : deux tours serrés hors thermique
    if (cmd.tourne && cmd.frein >= 2 && a.th < 4) { suivi.tours += Math.abs(v.om) * dt; if (suivi.tours > 4 * PI) { suivi.tours = 0; plus('Spirale', 50); } } else suivi.tours = 0;
    const nu = a.source; if (nu && a.th > 8 && v.h > nu.plafond - 25) { if (suivi.plafond !== nu) { suivi.plafond = nu; plus('Au nuage', Math.round(nu.plafond / 10)); } } else if (suivi.plafond && v.h < suivi.plafond.plafond - 100) suivi.plafond = null;
    // vol de pente : hauteur gagnée le long du relief
    if (a.pente > 5 && a.th < 6) { v.tPente = 1; if (v.vs < 0) { suivi.gp = (suivi.gp || 0) - v.vs * dt; if (suivi.gp > 70) { suivi.gp = 0; plus('Vol de pente', 50); } } } else if ((v.tPente = Math.max(0, v.tPente - dt)) <= 0) suivi.gp = 0;
    // obstacles frôlés
    const k = m.type(v.x), n = Math.floor(v.x / 300), mx = mod(v.x, 300); if (n !== suivi.passe) {
      if (k === 'cables' && mx > 120 && mx < 180) { if (alt > 94 && alt < 122) { suivi.passe = n; plus('Au ras des câbles', 80); } else if (alt < 60) { suivi.passe = n; plus('Sous les câbles', 120); } }
      const s = { crete: 176, falaise: 130, pierrier: 162, neve: 138 }[k]; if (s && Math.abs(mx - s) < 14 && alt > 2 && alt < 24) { suivi.passe = n; plus('Crête frôlée', 60); }
    }
  }

  /** 360 : il s'engage si l'on tourne sans être porté ; poids des mains ou ascendance, il ralentit sur un tour. Lâché engagé, il se paie : ressource, puis abattée à retenir d'un peu de frein. */
  function spiraler(dt, a) {
    if (v.dec && v.front) v.ferme = 0; if (v.dec || v.ferme > 0) { v.spi = 0; v.sort360 = null; suivi.spire = 0; return; }
    if (cmd.tourne) {
      const serre = a.th < 4 && a.th + a.pente < SPIRALE.porte && /* un souffle de pente ne porte pas : on descend quand même */ v.ore < .5 && !cmd.oreilles && cmd.frein !== 1; suivi.spire = serre ? suivi.spire + Math.abs(v.om) * dt : Math.max(0, suivi.spire - Math.abs(v.om) * dt * 1.2);
      const avant = v.spi; if (!serre) v.spi = Math.max(0, v.spi - dt / 2.2); else if (suivi.spire > SPIRALE.avant) v.spi = Math.min(1, v.spi + dt * aile.vire * (cmd.frein ? .8 : .55)); if (avant < .3 && v.spi >= .3) dire('engage');
    }
    const s = v.sort360; if (!s) return; s.t += dt; if (s.t > SPIRALE.abattee) { v.sort360 = null; return; } if (s.t < SPIRALE.ressource) return;
    if (!s.dit) { s.dit = true; dire('abattee'); } if (!cmd.frein) s.nu += dt; // bras hauts, rien ne retient l'aile
    if (s.f > SPIRALE.FORT && s.nu > .55) { v.ferme = 1; v.front = true; v.tfront = 0; v.repris = 0; v.demi = false; v.sort360 = null; dire('ferme', 'frontale'); }
  }

  function voler(dt, t) {
    const g = sol(v.x), alt = v.h - g, bas = alt < 30 && m.pente(v.x, v.h) < 8, a = m.lireAir(v.x, v.h, t); v.air = a; const dOr = v.orage == null ? 1e9 : v.x - v.orage, asp = st01(330, 60, dOr) * Math.min(1, Math.max(0, alt - 25) / 60);
    v.msg = ''; for (const k of ['bulle', 'vent', 'aimant', 'sauf']) if (v[k] > 0) v[k] -= dt;
    v.b += (CRANS[cmd.frein].b - v.b) * Math.min(1, dt * 9); if (!cmd.acc) v.arme = true; v.acc += ((v.arme && cmd.frein < 3 ? BARREAUX[cmd.acc] : 0) - v.acc) * Math.min(1, dt * 5);
    if (cmd.oreilles && (v.dec || v.ferme > 0)) cmd.oreilles = false; v.ore += ((cmd.oreilles ? 1 : 0) - v.ore) * Math.min(1, dt * 4); // une aile fermée ou décrochée rouvre les oreilles, et rend les freins
    if (cmd.frein > 1) v.tfrein = v.reel; // lever le pouce au dernier moment ne gâche pas le posé
    // décrochage : mains sous les fesses trop longtemps, à toute hauteur ; hdec, la hauteur de chute, décide au sol entre posé et crash
    if (v.dec) { v.tdec += dt; v.hdec = Math.max(v.hdec, v.h0 - g); if (cmd.frein < 2 && v.tdec > .6) { v.rel += dt; if (v.rel > .35) { v.dec = false; v.tdec = 0; v.rel = 0; v.v = 70; v.sortie = v.reel; } } else v.rel = 0; v.msg = v.hdec > HOMME ? 'Décrochage : relâche les freins !' : 'Décroché près du sol, tiens bon !'; }
    else { v.tdec = cmd.frein === 3 ? v.tdec + dt : Math.max(0, v.tdec - dt * 2); if (v.tdec > .95 * aile.marge) { v.dec = true; v.hdec = alt; v.h0 = v.h; v.tdec = 0; dire('decroche'); } }
    // fermeture : accélérer à fond dans les turbulences ; oreilles faites, l'aile tient mieux
    if (v.ferme > 0 && v.front) { /* frontale : un peu de frein rouvre une moitié, puis bras hauts rouvre toute la voile ; l'un sans l'autre ne suffit pas */ v.tfront += dt; if (cmd.frein === 1 || cmd.frein === 2) v.repris += dt; v.demi = v.repris > .4; const rend = v.demi && !cmd.frein; if (rend) v.ferme -= dt * 2.2; v.msg = rend ? 'Elle se rouvre !' : v.demi ? 'Une moitié rouverte : bras hauts !' : 'Fermeture frontale : freine un peu !'; }
    else if (v.ferme > 0) { v.ferme -= dt * (cmd.frein === 1 || cmd.frein === 2 ? 1.8 : .8); v.msg = 'Fermeture : freine un peu pour rouvrir'; } else { v.tacc = v.acc > .8 && a.agit > .3 && v.ore < .5 ? v.tacc + dt : Math.max(0, v.tacc - dt); if (v.tacc > 1.2) { v.ferme = 1.4; v.front = false; v.tacc = 0; dire('ferme'); }
      // rouleaux, sous le vent d'un relief : bras hauts, rien ne retient l'aile ; accélérée, elle se ferme plus vite
      v.troul = a.trouble > .4 && !cmd.frein && v.ore < .5 && !v.dec ? v.troul + dt * (1 + v.acc) : Math.max(0, v.troul - dt * 2); if (v.troul > 1) { v.ferme = 1.4; v.front = false; v.troul = 0; v.tacc = 0; dire('ferme', 'rouleaux'); } }
    spiraler(dt, a); const sortie = v.sort360, plonge = sortie && sortie.t >= SPIRALE.ressource ? sortie.f * (cmd.frein ? .35 : 1) : 0;
    // virage
    const vif = CRANS[cmd.frein].om * aile.vire * lerp(1, OREILLES.vire, v.ore) * (1 + SPIRALE.tour * v.spi); let om; if (cmd.tourne) { v.appui += dt; om = v.sens * vif; } else { const but = v.cible ?? Math.round(v.th / PI) * PI, e = but - v.th; om = clamp(e * 5, -vif * 1.25, vif * 1.25); if (Math.abs(e) < .06) v.cible = null; } const front = v.ferme > 0 && v.front && !v.demi; if (v.dec || front) om = 0; else if (v.ferme > 0) om += v.front ? .5 : 1.1;
    v.om += (om - v.om) * Math.min(1, dt * 7); v.th += v.om * dt; v.bank += (lerp(clamp(v.om / 2.6, -1.1, 1.1) * (Math.abs(v.om) > .4 ? .62 : 0), SPIRALE.bank * (Math.sign(v.om) || 1), v.spi) - v.bank) * Math.min(1, dt * 5);
    // polaire : vitesse et chute selon le frein et l'accélérateur
    const f = v.b; let vb = lerp(lerp(64, 27, f), 104, v.acc) * aile.v * lerp(1, OREILLES.v, v.ore), ch = lerp(f < .3 ? lerp(9, 7.2, f / .3) : lerp(7.2, 14, (f - .3) / .7), 22, v.acc) * aile.chute + OREILLES.chute * v.ore + Math.abs(v.om) * 1.9 * aile.tour; if (bas && f > .35) { const k = (f - .35) / .65; vb = lerp(vb, 13, k); ch = lerp(ch, lerp(2.6, 6.5, st01(.7, 1.8, v.tdec)), k); }
    vb *= lerp(1, SPIRALE.v, v.spi); ch += SPIRALE.chute * v.spi; if (sortie) { if (plonge) { vb *= 1 + .45 * plonge; ch += 16 * plonge; } else vb = lerp(vb, 26 * aile.v, sortie.f); }
    if (v.dec) { vb = 9; ch = 66; } if (front && !v.dec) { vb = 16; ch = 66; } else if (v.ferme > 0) { ch += 26; vb *= .7; }
    // ressource : la vitesse perdue devient de la hauteur, la vitesse reprise se paie
    const v0 = v.v; v.v += (vb - v.v) * Math.min(1, dt * (bas ? 1.9 : vb < v.v ? 2.6 : 1.25)); const dv = (v.v - v0) / dt; v.tang += (clamp(dv / 105 + .3 * plonge + a.trouble * .2 * sin(t * 4.3 + v.x * .05), -.45, .36) - v.tang) * Math.min(1, dt * 7);
    const ech = v.dec || v.ferme > 0 ? 0 : -v0 * dv / GRAV * lerp(.3, 1, st01(8, 60, alt)) * aile.res * (sortie && !plonge ? 1 + SPIRALE.elan * sortie.f : 1); v.res += (ech - v.res) * Math.min(1, dt * 9);
    const monte = a.th + a.pente + a.remous + asp * 75 + (v.bulle > 0 ? 62 : 0); v.vsb += (ch * lerp(1, arcade ? 1.35 : 1.1, st01(20, 80, alt)) * (v.vent > 0 ? .35 : 1) - monte - v.vsb) * Math.min(1, dt * (v.dec || front ? 4 : v.sauf > 1.5 ? .8 : 3)); v.vs = v.vsb - v.res;
    const vx = v.v * cos(v.th) + (v.vent > 0 ? 48 : 0) - asp * 22 + m.vent * 10 * st01(8, 50, alt); /* l'air emporte l'aile : elle dérive avec les thermiques penchés */ v.x += vx * dt; v.h -= v.vs * dt; v.zd += v.v * sin(v.th) * dt; v.zd *= 1 - Math.min(1, dt * (cmd.tourne ? .5 : 2.2));
    if (v.x < -1050) { v.x = -1050; if (cos(v.th) < 0 && v.cible == null) v.cible = Math.round(v.th / PI + 1) * PI; } if (v.reel < LIMITE) v.max = Math.max(v.max, v.x); v.deb += (((v.dec ? v.hdec <= HOMME : alt < 44 && a.pente < 8) ? 1 : 0) - v.deb) * Math.min(1, dt * 3.5);
    figures(dt, alt, a, vx); ramasser(dt);
    if (!v.msg && sortie) v.msg = cmd.oreilles ? `${plonge ? 'Abattée' : 'Ressource'} : lâche les oreilles !` : plonge ? 'Abattée : freine un peu !' : 'Ressource : prépare les freins'; if (!v.msg && v.spi > .3) v.msg = cmd.frein === 1 || cmd.oreilles ? 'Le 360 ralentit...' : '360 engagé : poids des mains avant de lâcher';
    if (!v.msg) { if (asp > .05) v.msg = 'L’orage t’aspire, file !'; else if (v.orage != null && v.temps < regle.orage + 4) v.msg = 'L’orage arrive derrière toi !'; else if (v.temps > regle.orage - 10 && v.temps < regle.orage - 6) v.msg = 'Le ciel se charge...'; else if (cmd.frein === 3) v.msg = alt < HOMME ? 'Tiens le frein jusqu’au sol' : 'Limite du décrochage : trop haut !'; else if (v.tacc > .4) v.msg = 'L’aile s’agite, ralentis'; else if (a.trouble > .3 && !cmd.frein && v.ore < .5 && !cmd.oreilles) v.msg = 'Rouleaux : freine un peu, l’aile peut se fermer'; else if (a.trouble > .4 && cmd.frein < 2) v.msg = 'Air perturbé derrière la crête'; else if (alt < (cmd.oreilles ? 60 : 26) && v.x > 0 && !suivi.rasOk && cmd.frein < 2 && !v.acc) v.msg = cmd.oreilles ? 'Lâche les oreilles pour te poser' : 'Mousquetons pour te poser'; }
    contact(alt);
  }

  /** Point le plus haut du terrain (300 de large) où se trouve x. */
  const sommet = x => { const x0 = Math.floor(x / 300) * 300; let h = 0; for (let d = 0; d < 300; d += 3) h = Math.max(h, sol(x0 + d)); return h; };

  function contact() {
    const s = sol(v.x), k = m.type(v.x), mx = mod(v.x, 300); if (v.sauf > 0) { if (v.h < s + 2) { v.h = s + 2; v.vsb = Math.min(v.vsb, -30); } return; }
    if (k === 'foret' && v.h < s + 26) return finir(false, 'Dans les arbres', 'Une forêt ne pardonne pas.', CRASH, 'arbres');
    if (k === 'cables' && mx > 40 && mx < 260 && v.h < s + 94 && v.h > s + 62) return finir(false, 'Dans les câbles', 'Passe bien au-dessus, ou franchement dessous.', CRASH, 'cables');
    if (v.h > s) return; v.h = s; if (v.x < 0 && v.x < -300 && v.tl < 3) return; // il glisse encore sur la piste d'envol
    if (k === 'lac' && mx > 38 && mx < 262) return finir(false, 'À l’eau !', 'Le lac refroidit l’air, et le pilote.', CRASH, 'eau'); if (!['champ', 'prairie', 'atterro', 'crete', 'montagne'].includes(k)) return finir(false, 'Terrain impossible', 'Pose-toi dans un champ, une prairie ou sur la cible.');
    if ((sol(v.x + 12 * Math.sign(cos(v.th))) - s) / 12 > .55) return finir(false, 'Contre la pente', 'Passe la crête plus haut, ou fais demi-tour avant.');
    const vh = Math.abs(v.v * cos(v.th)); // chaque raté dit sa vraie cause
    const chute = v.dec || v.reel - (v.sortie ?? -9) < 2.5; // l'aile vole encore mal juste après un décrochage
    if (chute && v.hdec > HOMME) return finir(false, 'Décroché trop haut', 'Attends d’être à moins d’un pilote du sol pour décrocher.');
    if (!chute && vh > 47) { finir(false, 'Trop vite', 'Roulé-boulé ! Freine avant de toucher.'); if (v.fin) { const loin = vh * ROULADE / 2; v.roule = { x: v.x, sens: Math.sign(cos(v.th)) || 1, loin, tours: Math.round(loin / 26), fait: 0, bute: false }; } return; } // le secours a pu le sauver
    if (!chute && v.vs > (v.reel - (v.tfrein ?? -9) < .6 ? 17 : 8.8)) return finir(false, 'Trop dur', 'Freine un peu plus tôt pour amortir.');
    const doux = cmd.frein === 3 && vh < 24 && (!chute || v.hdec < RAS) ? .1 : 0, poser = (t, x, bonus) => finir(true, t, doux ? 'Arrondi parfait, au bord du décrochage : +10 %.' : chute ? 'Posé au décrochage, juste au-dessus du sol.' : x, bonus + doux);
    const d = Math.abs(mx - 165); if (k === 'atterro' && d < 13) poser( 'En plein dans la cible !', 'Posé parfait.', .5); else if (k === 'atterro' && d < 36) poser( 'Sur la cible', 'Beau posé.', .25); else if (k === 'crete' && s > sommet(v.x) - 9) poser('Posé au sommet', 'Quelle vue.', .3); else if (k === 'atterro') poser('Bien posé', 'Vol validé.', .1);
    else finir(true, 'Hors terrain', chute ? 'Posé au décrochage, juste au-dessus du sol.' : !arcade ? 'Vol validé.' : doux ? 'Bel arrondi, mais loin du terrain : pas de bonus.' : 'Vol validé, sans points d’atterrissage.');
  }

  /** Emporté par son élan, il roule au sol en ralentissant ; l'eau ou une paroi l'arrête. Ne compte pas dans la distance. */
  function rouler() {
    const r = v.roule, u = Math.min(1, v.tl / ROULADE), x = r.x + r.sens * r.loin * u * (2 - u), mx = mod(x, 300); r.fait = u * (2 - u);
    if ((m.type(x) === 'lac' && mx > 38 && mx < 262) || (sol(x + 12 * r.sens) - sol(x)) / 12 > .8) r.bute = true; if (!r.bute) v.x = x;
    v.h = sol(v.x) + 6 * (1 - u) * Math.abs(sin(PI * r.tours * r.fait));
  }

  /** Remise en l'air au treuil depuis l'endroit du posé (mode balade). */
  function treuiller() { const x = Math.max(v.x, -300); Object.assign(v, { ph: 'treuil', remorque: true, roule: null, tl: 0, fin: null, x, h: sol(x), v: 0, vs: 0, vsb: 0, res: 0, tang: 0, th: Math.round(v.th / (2 * PI)) * 2 * PI, om: 0, bank: 0, b: 0, acc: 0, ore: 0, gonf: 0, dec: false, ferme: 0, spi: 0, sort360: null, cible: null, avale: false, deb: 1, hisse: { x: x + 520, h: sol(x) } }); cmd.frein = 0; cmd.tourne = false; suivi.spire = 0; }

  // ---- pas fixes et gestes : de quoi refaire le vol à l'identique (rejeu.js)
  let n = 0; const journal = [];
  function avancer() { n++; pas(PAS, n * PAS); }
  /** c : 0 à 3, cran de frein ; 4, 8 et 5, accélérateur au premier barreau, au deuxième, puis lâché ; 6 et 7, tourner tenu puis lâché ; 9 et 10, oreilles faites puis rouvertes. Les oreilles prennent les deux mains : les freins remontent et ne répondent plus tant qu'elles sont faites. Noté avec son pas jusqu'à la fin du vol compté. */
  function geste(c) {
    const barreau = c === 4 ? 1 : c === 8 ? 2 : c === 5 ? 0 : null;
    if (c < 4 ? cmd.frein === c || cmd.oreilles : barreau != null ? cmd.acc === barreau : c === 6 ? cmd.tourne || v.ph !== 'vol' : c === 7 ? !cmd.tourne : c === 9 ? cmd.oreilles || v.ph !== 'vol' || v.dec || v.ferme > 0 : !cmd.oreilles) return;
    if (!v.fin && !v.remorque) journal.push([n, c]); if (c < 4) cmd.frein = c; else if (barreau != null) cmd.acc = barreau; else if (c === 6) presser(); else if (c === 7) lacher(); else { cmd.oreilles = c === 9; if (c === 9) { cmd.frein = 0; dire('oreilles'); } }
  }

  function pas(dt, t) { bouger(dt, t); v.zoom = zoomVers(v.zoom, v.h - sol(v.x), dt); }
  function bouger(dt, t) {
    let haut = v.h - sol(v.x); if (v.ph === 'vol') { v.temps += dt; v.reel += dt; const s = m.souffler(dt, v.x); if (s != null) dire('brise', s); orage(dt); if (v.ph !== 'vol') return; dt *= lerp(1.06, regle.tempo, st01(15, 90, haut)); } else v.b += (CRANS[cmd.frein].b - v.b) * Math.min(1, dt * 9);
    v.tl += dt; m.maj(dt / (v.ph === 'vol' ? regle.tempo : 1), v.x, t, v.h); const court = cmd.acc;
    if (v.ph === 'attente') { v.msg = 'Garde « Courir » appuyé'; if (court) { v.ph = 'gonfle'; v.tl = 0; } }
    else if (v.ph === 'gonfle') { v.gonf = clamp(v.gonf + (court ? dt / 1.1 : -dt * .9), 0, 1); v.v += ((court ? 20 : 0) - v.v) * Math.min(1, dt * 3); marcher(dt); v.msg = court ? 'L’aile monte...' : 'Continue de courir !'; if (!v.gonf) v.ph = 'attente'; if (v.gonf >= 1) { v.ph = 'tempo'; v.tl = 0; cmd.frein = 0; dire('cran'); } }
    else if (v.ph === 'tempo') { v.msg = 'Baisse un cran de frein pour retenir l’aile'; v.dep = Math.min(arcade ? 2 : .8, v.dep + dt / 2.1); v.v += (16 - v.v) * dt * 3; marcher(dt); if (cmd.frein > 0 || (!arcade && v.tl > 2.4)) { v.ph = 'course'; v.tl = 0; v.arme = false; dire('cran'); } else if (v.dep > 1) { v.ph = 'rate'; v.tl = 0; dire('ferme'); } }
    else if (v.ph === 'rate') { v.msg = 'L’aile est passée devant. On recommence !'; v.gonf = clamp(v.gonf - dt / .8, 0, 1); v.v *= 1 - dt * 4; if (v.tl > 1.6) { Object.assign(v, { ph: 'attente', x: -610, h: sol(-610), v: 0, gonf: 0, dep: 0, tl: 0 }); cmd.frein = 0; } }
    else if (v.ph === 'course') { v.dep = Math.max(0, v.dep - dt * 3); if (v.tl > .35) cmd.frein = 0; v.msg = court ? 'Cours, cours !' : 'Garde « Courir » appuyé'; v.v += ((court ? 66 : 30) - v.v) * Math.min(1, dt * 1.8); marcher(dt); if ((v.v > 42 && v.x > -512) || v.x > -470) { v.ph = 'vol'; v.tl = 0; v.vsb = 7; v.v = Math.max(v.v, 48); v.h += 1; cmd.frein = 0; dire('envol'); } }
    else if (v.ph === 'treuil') { v.gonf = Math.min(1, v.gonf + dt / 1.2); v.msg = 'Treuil : laisse-toi hisser'; if (v.gonf >= 1) { const k = st01(1.2, 2.4, v.tl); v.v += (40 - v.v) * Math.min(1, dt * 2); v.x += v.v * dt; v.h += 74 * k * dt; v.vs = -74 * k; v.tang += (-.3 * k - v.tang) * Math.min(1, dt * 4); v.deb += ((v.h - sol(v.x) < 40 ? 1 : 0) - v.deb) * Math.min(1, dt * 3); if (v.h - v.hisse.h > HISSE) { v.ph = 'vol'; v.tl = 5; v.vsb = -20; v.v = 58; v.hisse = null; dire('envol'); } } }
    else if (v.ph === 'vol') voler(dt, t);
    else if (v.avale) { v.msg = ''; v.h += 150 * dt; v.x -= 70 * dt; v.th += 5.5 * dt; v.bank = .7; v.tang = .2 * sin(v.tl * 9); v.deb = 0; }
    else { v.msg = ''; v.v *= 1 - Math.min(1, dt * 5); v.bank *= 1 - Math.min(1, dt * 5); v.th += (Math.round(v.th / PI) * PI - v.th) * Math.min(1, dt * 6); v.zd *= 1 - Math.min(1, dt * 3); const pendu = v.fin.lieu === 'arbres' || v.fin.lieu === 'cables'; v.deb += ((pendu ? 0 : 1) - v.deb) * Math.min(1, dt * 8); if (pendu) return; if (v.roule) return rouler(); const s = sol(v.x); if (v.h > s) v.h = Math.max(s, v.h - 60 * dt); } // accroché, il reste là-haut
  }
  function marcher(dt) { v.x += v.v * dt; v.h = sol(v.x); v.run += v.v * dt * .32; }
  return { v, cmd, monde: m, regle, aile, pas, avancer, geste, journal, get n() { return n; }, presser, lacher, treuiller, total: () => distance() + Math.round(v.pts), km };
}
