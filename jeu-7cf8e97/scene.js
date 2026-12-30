// La scène : choisit quoi montrer et où. Tout passe par des images déjà prêtes.
import { lerp, mod, clamp, st01, TAU, PI } from './outils.js';
import { pilote as gabarit, zoomVers, echellePlume, echelleBallon } from './gabarit.js';

export const HT = 360;
const NPSI = 16, S0 = 15, COM = [0, .3, .65, 1], PIT = [-.4, -.2, 0, .18, .36];
const proche = (l, v) => { let m = 0; for (let i = 1; i < l.length; i++) if (Math.abs(l[i] - v) < Math.abs(l[m] - v)) m = i; return m; };

/** Posture la plus proche : [celle du pilote, miroir, celle de la voile si elle diffère] ; le côté gauche est le miroir du droit. */
export function choisir(o, t) {
  let ps = mod(o.psi + PI / 2, TAU) - PI / 2, bk = o.bank || 0; const mir = ps > PI / 2; if (mir) { ps = PI - ps; bk = -bk; } const p = o.pitch || 0, ph = n => Math.floor(mod(o.pas, TAU) / TAU * n) % n;
  if (o.crash) { const { lieu, t: d, roule: r } = o.crash, bat = q => Math.floor(q / .3) % 2; if (r && r.fait < 1) return ['k' + Math.floor(r.tours * r.fait * 3) % 3, mir, 'k2']; if (r) return ['ks' + bat(d), mir]; /* il roule, l'aile traîne derrière */ return [lieu === 'arbres' ? 'ka0' : lieu === 'cables' ? 'kc0' : lieu === 'eau' ? 'ke' + bat(d) : d < .45 ? 'k' + Math.floor(d / .15) : 'ks' + bat(d - .45), mir]; }
  if (o.sol > .03) return [o.cour ? `g${clamp(Math.round(o.sol * 10), 1, 10)},${ph(4)}` : o.joie ? 'joie' : 's' + clamp(Math.round(o.sol * 12), 1, 12), mir];
  if (o.cour) return [`r${clamp(Math.round(p / .15), 0, 3)},${ph(6)}`, mir]; if (o.stall) { const d = 'd' + Math.floor(mod(t, .93) / .3101); return o.deb > .25 ? [`b3,${o.deb > .75 ? 1 : 0},1`, mir, d] : [d, mir]; } /* décroché près du sol, il reste debout */ if (o.front) return ['f0', mir, 'fr' + (o.front.t < .22 ? 0 : 1 + Math.floor(mod(t, .54) / .2701))]; /* frontale : elle bascule devant, puis bat, repliée des deux côtés ; une moitié rouverte, c'est la fermeture d'un seul côté */ if (o.fold) return ['f' + Math.floor(mod(t, .81) / .2701), mir];
  const n = Math.abs(bk) < .13 ? 0 : Math.sign(bk) * (Math.abs(bk) < .47 || o.ore > .5 ? 1 : Math.abs(bk) < .84 ? 2 : 3), k = clamp(Math.round((ps + PI / 2) / PI * NPSI), 0, NPSI), droit = !n && Math.abs(ps - .55) <= .2;
  if (o.ore > .5) { if (!droit) return [`v${n},${k}`, mir, `o${n},${k}`]; if (o.acc > .25) { const i = o.acc > .75 ? 1 : 0; return [`a${i},1`, mir, 'oa' + i]; } const i = proche([-.2, 0, .18], p); return [o.deb > .25 ? `b0,${o.deb > .75 ? 1 : 0},1` : 'c0,' + (i + 1), mir, 'oc' + i]; }
  if (!droit) return [`v${n},${k}`, mir];
  if (o.acc > .25) return [`a${o.acc > .75 ? 1 : 0},${proche([-.2, 0, .18], p)}`, mir]; if (o.deb > .25) return [`b${proche(COM, o.b)},${o.deb > .75 ? 1 : 0},${p < -.1 ? 0 : 1}`, mir]; return [`c${proche(COM, o.b)},${proche(PIT, p)}`, mir];
}

/** Image d'une posture ; à défaut sa première variante, sinon le pilote posé. */
export const vueDe = (vues, k) => vues[k] || vues[k.slice(0, -1) + '0'] || vues.s12;

/** Hauteur du câble du haut au-dessus du sol, dans un tronçon « câbles » (0 à 300) : même courbe que le dessin de l’atelier. */
export const hauteurCable = mx => { const u = clamp((mx - 48) / 204, 0, 1); return 87 - 80 * u * (1 - u); };
const CIME = 3.15, FEUILLAGE = 39; // de l’accroche du pilote au haut de l’aile, en S ; hauteur des branches qui la retiennent
/** Après un choc dans les arbres ou les câbles, le pilote (y à l’écran) glisse jusqu’à ce que l’aile soit accrochée ; jamais vers le haut, jamais sous terre. */
export function suspendre(lieu, y, { sol, z, S, mx, t }) {
  if (lieu !== 'arbres' && lieu !== 'cables') return y; const h = lieu === 'cables' ? hauteurCable(mx) : FEUILLAGE;
  return lerp(y, Math.max(y, Math.min(sol - h * z + CIME * S, sol - 1.3 * S)), st01(0, .35, t));
}

export function creerScene(R, art) {
  const { im, objets: O } = art, cam = { x: -520, z: 1.9, dir: 1 }; let W = 780, base = 0, tenue = [], eclair = 0, attente = 1, fanions = [], textes = null; const o1 = art.im.objets;
  const sx = x => W / 2 + (x - cam.x) * cam.z, sy = h => base - h * cam.z;
  const obj = (k, x, y, z = 1, a = 1, coul, mir) => { const q = O[k]; R.img(o1, q[0], q[1], q[2], q[3], x - q[4] * z, y - q[5] * z, q[6] * z, q[7] * z, a, mir, coul); };
  const rect = (x, y, w, h, coul, a = 1) => { const q = O.blanc; R.img(o1, q[0] + 4, q[1] + 4, 4, 4, x, y, w, h, a, false, coul); };
  const trait = (k, x0, y0, x1, y1, ep, a, coul) => { const q = O[k]; R.trait(o1, q[0], q[1], q[2], q[3], x0, y0, x1, y1, ep, a, coul); };
  const plein = (t, a) => R.img(t, 0, 0, t.w, t.h, 0, 0, W, HT, a);
  const bande = (t, off, y, z) => { const w = t.w * z; for (let x = -mod(off, w); x < W; x += w) R.img(t, 0, 0, t.w, t.h, x, y, w + .6, t.h * z); };

  /** En jeu, le zoom vient de la simulation (vol.js) ; à l'accueil, la caméra le calcule. */
  function camera(v, m, dt, menu) { if (menu) v.zoom = zoomVers(v.zoom, v.h - m.sol(v.x), dt, .8); cam.z = v.zoom; cam.dir += (Math.cos(v.th) - cam.dir) * Math.min(1, dt * .9); if (!v.avale) cam.x += (v.x + cam.dir * W * (menu ? .24 : .17) / cam.z - cam.x) * Math.min(1, dt * 3.2); }
  function caler(v, menu) { cam.x = v.x + W * (menu ? .24 : .1); if (menu) v.zoom = .7; cam.z = v.zoom; cam.dir = 1; }
  /** Éclairs de l'orage, une fois par image : rend la force du tonnerre à jouer, sinon null. Ils ne changent rien au vol. */
  function foudre(v, dt) { if (v.orage == null) { eclair = 0; attente = 1; return null; } eclair = Math.max(0, eclair - dt * 3); if (v.fin || (attente -= dt) >= 0) return null; const d = v.x - v.orage; attente = 2 + 4 * Math.random() + d / 300; eclair = 1; return 1 - d / 1200; }

  // la voile d'abord, le pilote par-dessus : deux jeux d'images qui se marient librement
  function aile(x, y, S, o, t, a = 1, seul = false) { const [k, mir, voile] = choisir(o, t); for (const n of seul ? [1] : [0, 1]) { if (!tenue[n]) continue; const { vues, planches } = tenue[n], q = vueDe(vues, !n && vues[voile] ? voile : k), z = S / (S0 * q[7]); R.img(planches[q[0]], q[1], q[2], q[3], q[4], mir ? x - (q[3] - q[5]) * z : x - q[5] * z, y - q[6] * z, q[3] * z, q[4] * z, a, mir); } }

  // colonne d'air : lueur et rubans ; elle pâlit quand elle s'épuise, et suit son noyau qui se promène
  function colonne(q, m, t, etapes) {
    const X = h => sx(m.derive(q, h, t)), N = 10, pas = q.plafond / N, ge = O.colonne, fort = q.etat === 'vit' ? st01(0, 2.2, q.vie) : 0, y0 = m.sol(q.x), al = q.k;
    const c = [lerp(214, 240, fort), lerp(190, 150, fort), lerp(165, 70, fort)], la = q.r * 1.5 * cam.z;
    for (let i = 0; i < N; i++) { const a = y0 + i * pas * .97, b = y0 + (i + 1) * pas * .97; if (sy(b) > HT || sy(a) < 0) continue; const v0 = 1 - (i + 1) / N; R.biais(o1, ge[0], ge[1] + v0 * ge[3], ge[2], ge[3] / N, X(b), sy(b), X(a), sy(a), la, al * .46, [255, 214, 140]); }
    for (let i = 0; i < 7; i++) { const u0 = mod(t * .1 + i / 7, 1); let px = 0, py = 0; for (let s = 0; s <= etapes; s++) { const u = u0 - s * .021; if (u < 0) break; const h = y0 + u * (q.plafond - y0), an = u * 17 + i * 2.4, x = X(h) + Math.sin(an) * q.r * cam.z * (.3 + u * .5), y = sy(h) + Math.cos(an) * 3; if (s) trait('fil', px, py, x, y, 5 * (1 - s / (etapes + 2)), al * (.62 + .38 * Math.cos(an)) * Math.sin(PI * Math.min(1, u0)), c); px = x; py = y; } }
  }

  // souffle du vent qui remonte une pente : la seule indication visible du vol de pente
  function souffles(m, t) { const { face, X0: x0, PAS } = m.mesurePente, d = m.vent < 0 ? 1 : -1, fo = Math.min(1, Math.abs(m.vent) * 1.2); if (fo < .1) return; const a = cam.x - W / 2 / cam.z, b = cam.x + W / 2 / cam.z; for (let x = Math.ceil(a / 34) * 34; x < b; x += 34) { const i = Math.floor(((x < 0 ? x : mod(x, m.LONG)) - x0) / PAS); if (i < 0 || i >= face.length || face[i] * d < .3) continue; const pe = face[i] * d; for (let k = 0; k < 2; k++) { const u = mod(t * .42 + x * .0137 + k * .5, 1), xx = x + d * (16 - u * 34), h = m.sol(xx) + 9 + k * 15 + u * 26, X = sx(xx), Y = sy(h); trait('trait', X + d * 13 * cam.z, sy(h - 17 * pe), X, Y, 4.2, .9 * fo * Math.sin(u * PI) * Math.min(1, pe * 1.5), [255, 255, 250]); } } }

  // au-dessus des crêtes, des filets d'air de plus en plus larges ; derrière elles, des rouleaux qui s'éloignent
  function filets(m, t, detail) {
    const fo = Math.min(1, Math.abs(m.vent) * 1.2), s = m.vent < 0 ? 1 : -1; if (fo < .1) return; const g = W / 2 / cam.z;
    const ligne = (n, pt, ep, al, c) => { let [px, py] = pt(0); for (let i = 1; i <= n; i++) { const [x, y] = pt(i / n); trait('fil', sx(px), sy(py), sx(x), sy(y), ep, al, c); px = x; py = y; } };
    for (const c of m.cretes) { const tour = c.x < 0 ? 0 : Math.max(0, Math.round((cam.x - c.x) / m.LONG)), X = c.x + tour * m.LONG; if (Math.abs(X - cam.x) > g + 300) continue;
      for (let j = 0; j < 5; j++) { const d = 14 + j * c.haut * .19, { axe, large } = m.panache(d), u = mod(t * .3 + j * .37, 1), al = .85 * fo * c.force * Math.sin(u * PI) * (1 - .12 * j);
        ligne(6, q => { const e = 1.1 - u * .9 - q * .75, h = c.h + d - .45 * large * Math.max(0, e + .3) ** 2; return [X + s * (axe + e * large), h]; }, 5.5, al, [255, 255, 250]); }
      for (let j = 0; j < (detail > 1 ? 5 : 3); j++) { const u = mod(t * .16 + j * .381, 1), d = 25 + u * c.sillage * .75, x = X - s * d, r = 11 + 6 * mod(j * .618, 1), h = Math.max(m.sol(x) + r + 8, c.h - d * .35 - 12 - 26 * mod(j * .618, 1)), a0 = t * 2.6 + j * 2;
        ligne(9, q => { const a = a0 + q * 7.5, k = r * (.2 + .8 * q); return [x - s * Math.cos(a) * k, h + Math.sin(a) * k]; }, 4.5, .9 * m.trouble(x, h) ** .5 * Math.sin(u * PI), [92, 122, 184]); }
    }
  }

  // manche à air : couchée par le vent, pendante quand il tombe
  function manche(m, x, h, L, t) { const X = sx(x); if (X < -60 || X > W + 60) return; const w = m.vent, f = Math.min(1, Math.abs(w) * 1.15), an = lerp(1.5, .1, f) + Math.sin(t * (3 + 5 * f) + x) * (.03 + .06 * f), Y = sy(m.sol(x) + h), s = w < 0 ? -1 : 1, l = L * cam.z; trait('manche', X, Y, X + s * Math.cos(an) * l, Y + Math.sin(an) * l, l * 18 / 44, 1); }

  /** Plante les fanions du vol, six au plus. Leurs textes sont écrits ici une fois pour toutes, sur une seule texture. */
  function poserFanions(l) {
    if (textes) R.liberer(textes); textes = null; fanions = l.slice(0, 6); if (!fanions.length) return;
    const e = document.createElement('canvas'); e.width = 512; e.height = 256; const x = e.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = '#fffaf0'; x.fillStyle = '#33415c';
    fanions.forEach((f, i) => [f.nom, f.distance].forEach((txt, n) => { let p = n ? 28 : 34; const X = i % 2 * 256 + 128, Y = (i >> 1) * 85 + (n ? 75 : 42); do x.font = `700 ${p}px "Gill Sans","Avenir Next","Trebuchet MS",Roboto,sans-serif`; while (x.measureText(txt).width > 238 && --p > 12); x.strokeText(txt, X, Y, 246); x.fillText(txt, X, Y, 246); }));
    textes = R.texture(e, 512, 256);
  }
  function planter(m) {
    const z = cam.z, g = .7 * z + .3, k = .3 * z + .6; // de loin, ils rétrécissent moins que le décor
    fanions.forEach((f, i) => { const X = sx(f.x); if (X < -90 || X > W + 90) return; const Y = sy(m.sol(f.x)) + 3 * z; obj(`fanion-${f.sorte}${f.raye ? '-raye' : ''}`, X, Y, g); R.img(textes, i % 2 * 256, (i >> 1) * 85, 256, 85, X + 11 * g - 64 * k, Y - 59 * g - 41 * k, 128 * k, 42.5 * k); });
  }

  function dessiner(jeu, t, { menu = false, detail = 2, jour = null } = {}) {
    const { v, monde: m } = jeu, z = cam.z, a = Math.max(0, v.h - m.sol(v.x)), { h, S, pied } = gabarit(z, v.deb), gy = lerp(212, 150, h); base = gy + a * z + pied + (v.h - a) * z;
    R.debut();
    // ciel, puis fondu vers l'orage ou l'heure suivante
    let sombre = 0; if (jour) { plein(im['ciel-' + jour.a], 1); if (jour.k > .01) plein(im['ciel-' + jour.b], jour.k); } else { sombre = st01(jeu.regle.orage - 12, jeu.regle.orage + 25, v.temps) * .55 + (v.orage == null ? 0 : .45 * st01(900, 200, v.x - v.orage)); if (sombre < .99) plein(im['ciel-midi'], 1); if (sombre > .01) plein(im['ciel-orage'], sombre); }
    const cy = lerp(0, 34, st01(120, 420, v.h)); bande(im.far, cam.x * .1 + 4000, 84 + cy, 1.08); bande(im.mid, cam.x * .3 + 4000, 180 + cy * 1.5, 1.05); if (base > 330) rect(0, 345 + cy, W, 60, [141, 181, 154]);
    // terrain
    const g = W / 2 / z, i0 = Math.max(0, Math.floor((cam.x - g) / m.CL)), i1 = Math.floor((cam.x + g) / m.CL); for (let i = i0; i <= i1; i++) { const s = im['terre-' + mod(i, m.TR.length)]; R.img(s, 0, 0, s.w, s.h, sx(i * m.CL), sy(150), m.CL * z + .7, 290 * z); }
    if (sx(60) > 0) { const s = im.mont; R.img(s, 0, 0, s.w, s.h, sx(0) - s.ox * z, base - s.oy * z, s.w * z, s.h * z); } const yb = base + 137 * z; if (yb < HT) rect(0, yb, W, HT - yb, [143, 180, 90]);
    if (jour) { const c = { matin: [255, 214, 160, .13], midi: [0, 0, 0, 0], soir: [255, 128, 70, .2] }, A = c[jour.a], B = c[jour.b], k = jour.k, q = A[3] * (1 - k) + B[3] * k; if (q > .01) rect(0, 0, W, HT, k > .5 && B[3] ? B : A[3] ? A : B, q); } else if (sombre > .02) rect(0, 0, W, HT, [58, 60, 100], sombre * .3);
    if (detail) { souffles(m, t); filets(m, t, detail); }
    manche(m, -500, 41, 28, t); for (let i = i0; i <= i1; i++) m.TR[mod(i, m.TR.length)].forEach((k, n) => { if (k === 'atterro') manche(m, i * m.CL + n * 300 + 246, 53, 40, t); });

    if (!menu) planter(m);
    const vis = m.visibles.filter(q => { const X = sx(q.x); return q.k > .02 && X > -170 && X < W + 170 + 180 * z; }); // marge à droite : les colonnes penchent vers la gauche
    const air = () => { for (const q of vis) colonne(q, m, t, detail > 1 ? 7 : 4); for (const q of vis) { const X = sx(m.derive(q, q.plafond, t)), y = sy(q.plafond + 12), gros = .8 + .4 * q.vigueur; if (y < -30) continue; if (q.etat === 'meurt' && q.k < .5) obj('wi', X, y - 20, .7 * z + .3, .5 + q.k); else obj('cu', X, y, (.35 + .65 * q.k) * (.75 * z + .42) * gros); const an = t * 1.1 + q.ph, hb = 210 + 60 * Math.sin(t * .13 + q.ph); if (detail && q.k > .5) { const c = Math.cos(an); obj('buse' + (Math.abs(Math.sin(an)) > .7 ? 0 : c > 0 ? 1 : 2), sx(m.derive(q, hb, t)) + Math.sin(an) * q.r * z, sy(hb) + c * 5 * z, .5 * z + .22, 1, undefined, c < 0); } } };
    // plumes et ballons
    if (!menu) for (let i = Math.floor((cam.x - g) / m.CL); i <= i1; i++) { const o = m.troncon(i); for (const p of o.plumes) { if (p.pris) continue; const X = sx(p.x), Y = sy(p.h); if (X > -20 && X < W + 20 && Y > -20 && Y < HT + 20) obj(p.or ? 'plume-or' : 'plume', X, Y + Math.sin(t * 3 + p.x) * 2, echellePlume(z)); } for (const b of o.ballons) { if (b.pris) continue; const X = sx(b.x), Y = sy(b.h) + Math.sin(t * 1.6 + b.ph) * 4; if (X > -40 && X < W + 40 && Y > -50 && Y < HT + 50) obj('b-' + b.sorte, X, Y, echelleBallon(z)); } }
    const px = sx(v.x), vol = v.ph === 'vol', py = v.ph === 'crash' ? suspendre(v.fin.lieu, sy(v.h) - pied, { sol: sy(m.sol(v.x)), z, S, mx: mod(v.x, 300), t: v.tl }) : sy(v.h) - pied;
    if (vol || v.ph === 'treuil') { const gs = sy(m.sol(v.x)); obj('ombre', px, gs + 5 * z, .62 * z + .25, .24, [30, 45, 45]); }
    if (vol && !menu && a < 170 && Math.abs(v.om) < .5 && v.vs > 2) { const s = Math.cos(v.th) >= 0 ? 1 : -1; let x = v.x, y = v.h; for (let i = 0; i < 90 && y > m.sol(x); i++) { x += (s * v.v + m.vent * 10) * .16; y -= v.vs * .16; } obj('fleche', sx(x), sy(m.sol(x)) - 12, .8); }
    if (v.ph === 'treuil' && v.hisse) { const X = sx(v.hisse.x), Y = sy(m.sol(v.hisse.x)); obj('treuil', X, Y - 8 * z, .55 * z + .2); let ax = px, ay = py + S * .3; for (let i = 1; i <= 8; i++) { const u = i / 8, x = lerp(px, X, u), y = lerp(py + S * .3, Y - 10, u) + Math.sin(u * PI) * 14; trait('fil', ax, ay, x, y, 2.6, .85, [51, 65, 92]); ax = x; ay = y; } }

    const sol = !vol && !v.avale, pose = v.ph === 'pose', psi = v.th + .55 * Math.cos(v.th);
    const o = { psi, crash: v.ph === 'crash' && v.fin.lieu !== 'orage' ? { lieu: v.fin.lieu, t: v.tl, roule: v.roule } : null, bank: v.bank, b: v.b, acc: sol ? 0 : v.acc, ore: vol ? v.ore : 0, deb: v.deb, cour: v.v > 5 && sol && v.ph !== 'treuil' && !v.fin, sol: v.avale ? 0 : pose ? st01(.35, 1.9, v.tl) : v.ph === 'crash' ? st01(0, 1, v.tl) : sol ? 1 - st01(0, 1, v.gonf) : 0, joie: pose && v.tl > 2.1, stall: v.dec && !sol, fold: v.ferme > 0 && (!v.front || v.demi) && !sol, front: v.ferme > 0 && v.front && !v.demi && !sol ? { t: v.tfront } : null, pitch: v.ph === 'tempo' || v.ph === 'rate' ? v.dep * .45 : v.tang, pas: v.run };
    const pilote = () => { if (v.bulle > 0) obj('halo', px, py - S * 2, 2.1, .5 * Math.min(1, v.bulle), [255, 170, 80]); if (v.aimant > 0) obj('halo', px, py - S, 2.4 + .2 * Math.sin(t * 6), .3, [170, 130, 240]); const sv = v.sauf > 0 && vol ? Math.min(st01(2.5, 2.25, v.sauf), st01(0, .3, v.sauf)) : 0; // le secours s'ouvre, puis l'aile reprend
      if (sv) { const q = im.secours, e = S * .062, l = e * (.35 + .65 * sv); R.img(q, 0, 0, q.w, q.h, px + Math.sin(t * 5) * 2 - q.ox * l, py - S * .7 - q.oy * e * sv, q.w * l, q.h * e * sv); }
      aile(px, py + v.zd * .05, S * (1 + v.zd * .0015), sv ? { psi: .55 * (Math.cos(v.th) < 0 ? -1 : 1) + (Math.cos(v.th) < 0 ? PI : 0), b: 0, pitch: 0 } : o, t, 1, sv > .3); };
    if (v.zd > 0 || !vol) { air(); pilote(); } else { pilote(); air(); }
    if (v.orage != null) front(sx(v.orage), t, v);
    if (vol && (v.v > 78 * jeu.aile.v || v.vent > 0)) { const k = v.vent > 0 ? 1 : st01(78, 104, v.v / jeu.aile.v), s = Math.cos(v.th) >= 0 ? 1 : -1; for (let i = 0; i < 9; i++) { const u = mod(t * (1.5 + i % 3 * .35) + i * .37, 1), x = W / 2 + s * (W * .55 - u * W * 1.1), y = 40 + mod(i * 73, 250); trait('fil', x, y, x + s * (30 + i % 4 * 14), y, 3, .55 * k * Math.sin(u * PI), [255, 254, 248]); } }
    return R.fin();
  }

  function front(X, t, v) {
    const e = eclair; if (e > .02) rect(0, 0, W, HT, [244, 241, 255], e * .3); if (X < -330) return; const q = O.rideau; if (X > 190) rect(0, 0, X - 189, HT, [58, 60, 96], .96); R.img(o1, q[0] + 1, q[1] + 4, q[2] - 2, 8, X - 190, 0, 300, HT, .96, false, [64, 66, 102]);
    for (let i = 0; i < 46; i++) { const x = X + 70 - mod(Math.sin(i * 12.99) * 43758.5, 420), y = 110 + mod(Math.sin(i * 78.23) * 9631.7 + t * 520, 270); if (x > -10) trait('fil', x, y, x - 7, y + 20, 2, .45 * st01(X + 90, X - 20, x), [213, 220, 240]); }
    obj('cb', X - 300, 176, 1.5); obj('cb', X - 90 + Math.sin(t * .7) * 3, 158, 1.35); if (e > .35) obj('eclair', X - 60 - mod(Math.floor(v.orage) * 7, 90), 206, 1, e);
  }
  return { camera, caler, foudre, poserFanions, dessiner, habiller(t) { tenue = t; }, largeur(w) { W = w; }, cam, ecran: (x, h) => [sx(x), sy(h)] };
}
