// Assemble tout : chargement, commandes, boucle, menus, installation.
import { clamp, st01, mod, lerp, memoire } from './outils.js';
import { creerRendu } from './rendu.js';
import { creerScene, HT } from './scene.js';
import { creerVol } from './vol.js';
import { creerHorloge } from './horloge.js';
import { coupleDe } from './ailes.js';
import * as son from './son.js';
import * as ui from './interface.js';
import * as hangar from './hangar.js';
import * as comptoir from './comptoir.js';
import * as carnet from './carnet.js';
import { coder, REGLES } from './rejeu.js';
import * as pseudo from './pseudo.js';
import * as enligne from './enligne.js';
import { noterVol, meilleureDistance, proposer, rejouable, attente } from './scores.js';
import { grouper, reunir, franchis, phrase } from './fanions.js';
const VERSION = '7cf8e97'; // numéro inscrit par publier.sh
if (VERSION === 'dev') hangar.toutOuvrir(); // en local, toutes les voiles, sellettes, couleurs et pilotes sont à disposition
const { $, reglages } = ui, Q = new URLSearchParams(location.search), toucher = matchMedia('(pointer: coarse)').matches;

let ix, R, scene, jeu, horloge, vol, fanions = [], etat = 'charge', T = 0, ecranJeu = $('jeu'), mode = 'arcade', finVue = false, W = 780;
// ---- chargement
const leger = () => reglages.qualite === 'basse' || (reglages.qualite === 'auto' && (navigator.deviceMemory || 4) <= 2) || R.maxTexture < 4096;
const avance = (k, txt) => { $('crete').style.strokeDashoffset = 100 - k * 100; $('attente').setAttribute('aria-valuenow', Math.round(k * 100)); if (txt) $('quoi').textContent = txt; };
async function image(nom, reduire) {
  const r = await fetch(`img/${nom}.webp?v=${ix.v}`); if (!r.ok) throw new Error(`${nom} : ${r.status}`); const b = await r.blob(); let i;
  if (self.createImageBitmap) i = await createImageBitmap(b, { premultiplyAlpha: 'premultiply' }).catch(() => createImageBitmap(b));
  else { i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); URL.revokeObjectURL(i.src); }
  if (!reduire) return i; const e = document.createElement('canvas'); e.width = i.width >> 1; e.height = i.height >> 1; const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, e.width, e.height); i.close?.(); return e;
}
async function monter() {
  R = creerRendu(ecranJeu, Q.has('2d')); const petit = leger(), im = {}, noms = [...Object.keys(ix.images), 'objets']; let n = 0;
  const poser = async nom => {
    const i = await image(nom, petit), k = petit ? 2 : 1, d = ix.images[nom], t = R.texture(i, d ? d.w : i.width * k, d ? d.h : i.height * k); if (d) { t.ox = d.ox; t.oy = d.oy; }
    im[nom] = t; if (R.genre === 'WebGL') i.close?.(); avance(.1 + .7 * ++n / noms.length, 'Je dessine les montagnes');
  };
  const file = noms.slice(); await Promise.all([1, 2, 3].map(async () => { while (file.length) await poser(file.shift()); })); // trois à la fois : la mémoire des petits téléphones reste sage
  const s = creerScene(R, { im, objets: ix.objets }); avance(.82, 'Je déplie la voile'); garderobe = {}; const lent = setTimeout(avance, 1500, .9, 'Je peigne mes suspentes'); try { await habiller(hangar.porte(), s).catch(() => habiller(hangar.BASE, s)); } finally { clearTimeout(lent); } // sans réseau, la voile de base est toujours là
  scene = s; taille(); if (jeu) { scene.caler(jeu.v, etat === 'accueil'); scene.poserFanions(fanions); } // en pause, le zoom du vol ne bouge pas : il compte dans la simulation
}

// ---- tenue : seuls la voile et le pilote portés sont en mémoire
let garderobe = {}, demande = 0;
const planchesDe = p => ({ voile: Array.from({ length: ix.voiles[p.voile] }, (_, i) => `voile-${p.voile}-${i}`), pilote: Array.from({ length: ix.pilotes[p.pilote + '-' + p.sellette] }, (_, i) => `pilote-${p.pilote}-${p.sellette}-${i}`) });
const nomTenue = (p, r) => r === 'voile' ? 'voile-' + p.voile : `pilote-${p.pilote}-${p.sellette}`;
async function habiller(p, s = scene) {
  const n = ++demande, rendu = R, petit = leger(), k = petit ? 2 : 1, noms = planchesDe(p), cle = { voile: p.voile + '/' + p.couleur, pilote: p.pilote + '/' + p.sellette }, neuf = {};
  const jeter = l => l?.forEach(t => rendu.liberer(t));
  try {
    for (const r of ['voile', 'pilote']) { if (garderobe[r]?.cle === cle[r]) continue; const l = []; neuf[r] = { cle: cle[r], planches: l, vues: null }; const q = await fetch(`img/${nomTenue(p, r)}.json?v=${ix.v}`); if (!q.ok) throw new Error('postures ' + q.status); neuf[r].vues = await q.json(); if (n !== demande) return;
      for (const nom of noms[r]) { let i = await image(nom, petit); if (n !== demande) return; if (r === 'voile' && p.couleur !== 'lagon') { let e = i; if (!(e instanceof HTMLCanvasElement)) { e = document.createElement('canvas'); e.width = i.width; e.height = i.height; e.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0); i.close?.(); } i = hangar.teindre(e, p.couleur); } l.push(rendu.texture(i, i.width * k, i.height * k)); if (rendu.genre === 'WebGL') i.close?.(); } }
    if (n !== demande || rendu !== R) return; for (const r in neuf) { jeter(garderobe[r]?.planches); garderobe[r] = neuf[r]; delete neuf[r]; } s.habiller([garderobe.voile, garderobe.pilote]);
  } finally { for (const r in neuf) jeter(neuf[r].planches); }
}
/** Les plumes ramassées rejoignent la bourse, même si le vol finit mal. */
function encaisser() { if (!jeu) return; hangar.gagner(jeu.v.plumes - (jeu.paye || 0)); jeu.paye = jeu.v.plumes; }

// ---- taille et qualité : la résolution baisse d'elle-même quand le téléphone peine
const NIV = [2, 1.5, 1.1, .8, .6]; let niv = 0, detail = 2;
function qualite() { const petit = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 8) <= 4; niv = reglages.qualite === 'basse' ? 3 : reglages.qualite === 'haute' ? 0 : petit ? 2 : 0; detail = niv > 2 ? 1 : 2; }
function taille() { const l = innerWidth, h = innerHeight; if (!l || !h || !R) return; const k = Math.min(devicePixelRatio || 1, NIV[niv]); ecranJeu.width = Math.round(l * k); ecranJeu.height = Math.round(h * k); W = HT * l / h; R.taille(W, HT); scene?.largeur(W); }
const cadence = { nb: 0, cumul: 0, mal: 0 };
function mesurer(ms) {
  cadence.nb++; cadence.cumul += ms; if (cadence.cumul < 900) return; const moy = cadence.cumul / cadence.nb; cadence.nb = cadence.cumul = 0;
  if (reglages.qualite === 'haute' || moy <= 21.5) { cadence.mal = 0; return; }
  if (++cadence.mal > 1) { cadence.mal = 0; if (niv < NIV.length - 1) { niv++; if (niv > 2) detail = 1; taille(); } else detail = 0; }
}

// ---- ce que le vol annonce
const SAUVE = { 'Dans les arbres': 'Sauvé des arbres !', 'Dans les câbles': 'Sauvé des câbles !', 'À l’eau !': 'Sauvé de l’eau !', 'Terrain impossible': 'Sauvé d’un mauvais terrain !', 'Contre la pente': 'Sauvé de la pente !', 'Décroché trop haut': 'Sauvé du décrochage !', 'Trop vite': 'Sauvé d’un posé trop rapide !', 'Trop dur': 'Sauvé d’un posé trop dur !' };
const DIT = {
  figure: d => { ui.annonce(mode === 'arcade' ? `${d.nom} +${d.pts}` : d.nom); son.note([523, 659, 784], .2, .07); son.vibrer(40); },
  plume: d => { son.note(d.or ? [784, 1047] : [880], .12, .06); if (d.or) ui.annonce(mode === 'arcade' ? `Plume d’or +${d.pts}` : 'Plume d’or', 'petite or'); },
  bonus: d => { ui.annonce(d === 'secours' ? 'Secours en réserve : il te sauvera d’un crash' : d === 'secours-deja' ? 'Secours déjà en réserve' : ui.BONUS[d].nom, d === 'secours' ? 'bon longue' : 'bon'); son.note([440, 554, 659, 880], .25, .07); son.vibrer(40); },
  brise: s => ui.annonce(s < 0 ? 'Le vent vient de face' : s ? 'Vent dans le dos' : 'Le vent tombe', 'petite'),
  secours: d => { ui.annonce(SAUVE[d] || 'Sauvé du crash !', 'bon longue'); son.note([392, 523, 784], .3, .08); son.vibrer([60, 40, 60]); }, orage: () => son.vibrer([60, 60, 60]), cran: () => son.vibrer(40), envol: () => son.vibrer(40),
  decroche: () => son.vibrer([60, 40, 120]), ferme: () => son.vibrer([40, 30, 40, 30, 120]), engage: () => son.vibrer(40), abattee: () => son.vibrer([60, 40, 60]), fin: f => { son.taire(); son.vibrer(f.ok ? 60 : [80, 60, 160]); if (f.ok) son.note([523, 659, 784, 1047], .35, .08); },
};
const dire = (k, d) => DIT[k]?.(d);
const saluer = f => { ui.annonce(phrase(f), 'bon'); son.note([659, 784, 988], .25, .08); son.vibrer(40); }; // fanion dépassé : aucun point, et le record ne se gagne qu'au posé

// ---- en ligne : jamais pendant un vol, et tout échec est silencieux
const libre = () => etat === 'accueil' || finVue, MODES = ['arcade', 'balade'];
/** Envoie ce qui attend, puis relit les records des fanions. Rend les suivis des vols. */
async function echanger() { const l = await enligne.envoyer(libre).catch(() => []); if (libre()) for (const m of MODES) enligne.rafraichirReperes(m, coupleDe(hangar.porte())); return l; }
/** Met le vol fini en attente s'il compte, et rend son numéro. Après un treuil, le vol compté est déjà parti. */
function publier(f) {
  if (jeu.v.remorque || enligne.choix() === 'non' || !rejouable(jeu.n, jeu.v.reel)) return null; const faitLe = Date.now(), id = `${faitLe}-${jeu.graine}`;
  return proposer({ id, regles: REGLES, mode, couple: jeu.couple, graine: jeu.graine, gestes: coder(jeu.journal), faitLe, points: mode === 'arcade' ? f.total : 0, metres: f.valide ? Math.round(f.km * 1000) : 0 }) ? id : null;
}
/** Sous le bilan : le bouton pour publier, puis la vérification et la place obtenue. Rien sans réseau. */
async function annoncerRang(id) {
  const vu = jeu, ici = () => jeu === vu && finVue, moi = enligne.identite(), n = attente().length; ui.rang(''); $('publier').hidden = !!moi || !n || enligne.choix() === 'non'; $('publier').textContent = id ? 'Publier ce vol' : 'Publier mes vols'; $('publier').onclick = () => pseudo.demander(() => { ui.ecran('fin'); annoncerRang(id); });
  let s = (await echanger()).find(q => q.id === id); if (!moi || !s || !ici()) return; if (s.etat === 'verification') { ui.rang('En vérification'); s = await enligne.suivre(s.vol, libre); if (!ici()) return; }
  if (s?.etat === 'refuse') return ui.rang(ui.message(s.motif)); if (s?.etat !== 'accepte') return ui.rang(''); const r = await enligne.flatteur(s.vol).catch(() => null); if (ici()) ui.rang(r ? ui.phraseRang(r) : 'Vol publié');
}
addEventListener('online', () => { if (libre()) echanger(); });

// ---- écrans
function accueil() { encaisser(); comptoir.compter(); etat = 'accueil'; son.taire(); relacher(); jeu = creerVol(ix, 'balade', 4, () => {}); Object.assign(jeu.v, { ph: 'vol', x: 500, h: 230, v: 40, deb: 0, gonf: 1 }); scene.caler(jeu.v, true); ui.montrerRecords(); ui.ecran('accueil'); echanger(); }
function lancer(m) {
  encaisser(); mode = m; son.ouvrir(); pleinEcran(); const graine = 1 + Math.floor(Math.random() * 9999), p = hangar.porte();
  jeu = Object.assign(creerVol(ix, m, graine, dire, hangar.reglage(p)), { graine, couple: coupleDe(p) }); horloge = creerHorloge(jeu); vol = { ...jeu, v: horloge.vue }; // vol : ce que la scène dessine
  const miens = [[jeu.couple, false], ['*', true]].map(([c, toutes]) => ({ sorte: 'moi', pseudo: 'Moi', metres: meilleureDistance(m, c)?.metres ?? 0, toutes }));
  fanions = grouper(reunir(miens, enligne.reperes(m, jeu.couple), enligne.identite()?.pseudo ?? null)); scene.poserFanions(fanions); // ils ne bougent plus jusqu'au prochain vol
  scene.caler(jeu.v); finVue = false; etat = 'jeu'; ui.effacerAnnonces(); ui.cran(0); ui.hud(jeu); ui.ecran('jeu'); veille();
}
function pause() { if (etat !== 'jeu' || jeu.v.fin) return; etat = 'pause'; encaisser(); son.taire(); relacher(); ui.ecran('pause'); }
function reprendre() { if (etat !== 'pause') return; son.ouvrir(); etat = 'jeu'; ui.ecran('jeu'); veille(); }
function rejouer() { if (mode === 'arcade') return lancer(mode); son.ouvrir(); jeu.treuiller(); horloge.caler(); finVue = false; ui.cran(0); ui.ecran('jeu'); }
function pleinEcran() { if (!toucher || document.fullscreenElement || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return; document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); }
let verrou = null; async function veille() { try { if (!verrou || verrou.released) verrou = await navigator.wakeLock?.request('screen'); } catch { /* écran non maintenu */ } }

// ---- commandes
let retenu = 0; // cran demandé pendant les oreilles, freins indisponibles : pris dès qu'elles se rouvrent
const crans = n => { n = clamp(n, 0, 3); retenu = jeu.cmd.oreilles ? n : 0; if (jeu.cmd.oreilles || n === jeu.cmd.frein) return; jeu.geste(n); ui.cran(n); son.vibrer(n === 3 ? 50 : 30); };
/** Accélérateur : 0 lâché, 1 premier barreau, 2 deuxième. */
const barreau = n => { if (n === jeu.cmd.acc) return; if (n) son.ouvrir(); if (n && jeu.cmd.acc) son.vibrer(30); jeu.geste([5, 4, 8][n]); ui.barreau(n); };
/** Oreilles faites tant que le bouton est tenu. */
const oreilles = oui => { const avant = jeu.cmd.oreilles, cran = jeu.cmd.frein; jeu.geste(oui ? 9 : 10); if (jeu.cmd.oreilles === avant) return; if (oui) retenu = cran; ui.oreilles(oui); ui.cran(jeu.cmd.frein); son.vibrer(30); };
let doigt = null, pied = null; const touches = new Set(); // pied : le doigt sur l'accélérateur ; touches : celles du clavier qui accélèrent
function relacher() { if (jeu) { for (const c of [5, 7, 10, 0]) jeu.geste(c); ui.cran(0); } doigt = pied = null; retenu = 0; touches.clear(); ui.barreau(0); ui.oreilles(false); for (const k of ['tourner', 'oreilles']) $(k).classList.remove('bas'); }
{
  const z = $('zone-frein'), pas = () => clamp(innerHeight * .1, 28, 44);
  z.addEventListener('pointerdown', e => { if (doigt || etat !== 'jeu') return; e.preventDefault(); z.setPointerCapture(e.pointerId); const b = $('jauge').getBoundingClientRect(); if (e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 10) crans(Math.floor((e.clientY - b.top) / b.height * 4)); doigt = { id: e.pointerId, y: e.clientY, n: retenu || jeu.cmd.frein }; });
  z.addEventListener('pointermove', e => { if (doigt?.id !== e.pointerId || etat !== 'jeu') return; const n = doigt.n + Math.round((e.clientY - doigt.y) / pas()); crans(n); if (n < 0 || n > 3) { doigt.n = clamp(n, 0, 3); doigt.y = e.clientY; } }); // en butée, le doigt repart de là
  const fin = e => { if (doigt?.id !== e.pointerId) return; doigt = null; crans(0); }; z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
  const tenir = (id, oui, non) => { const b = $(id); b.addEventListener('pointerdown', e => { if (etat !== 'jeu') return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('bas'); oui(); }); for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => { if (!b.classList.contains('bas')) return; b.classList.remove('bas'); non(); }); };
  // accélérateur : toucher le bas met au premier barreau, glisser vers le haut ou toucher le haut met au deuxième
  const a = $('acc'), enVol = () => a.classList.contains('curseur');
  a.addEventListener('pointerdown', e => { if (pied || etat !== 'jeu') return; e.preventDefault(); a.setPointerCapture(e.pointerId); const b = a.getBoundingClientRect(); barreau(enVol() && e.clientY < b.top + b.height / 2 ? 2 : 1); pied = { id: e.pointerId, y: e.clientY, n: jeu.cmd.acc }; });
  a.addEventListener('pointermove', e => { if (pied?.id !== e.pointerId || etat !== 'jeu') return; if (!enVol()) { pied.y = e.clientY; return; } const n = pied.n + Math.round((pied.y - e.clientY) / pas()); barreau(clamp(n, 1, 2)); if (n < 1 || n > 2) { pied.n = clamp(n, 1, 2); pied.y = e.clientY; } });
  const leve = e => { if (pied?.id !== e.pointerId) return; pied = null; barreau(0); }; a.addEventListener('pointerup', leve); a.addEventListener('pointercancel', leve);
  tenir('tourner', () => jeu.geste(6), () => jeu.geste(7)); tenir('oreilles', () => oreilles(true), () => oreilles(false));
  const acc = new Set(['ShiftLeft', 'ShiftRight', 'ArrowRight']), clavier = () => barreau(Math.min(2, touches.size)); // une touche : premier barreau ; flèche et Maj ensemble : deuxième
  addEventListener('keydown', e => { if (e.code === 'Escape') { etat === 'jeu' ? pause() : reprendre(); return; } if (etat !== 'jeu' || finVue) return; if (['ArrowUp', 'ArrowDown', 'Space', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'ArrowDown' && (!e.repeat || jeu.cmd.frein < 2)) { crans(jeu.cmd.frein + 1); return; } if (e.repeat) return; if (e.code === 'ArrowUp') crans(jeu.cmd.frein - 1); else if (e.code === 'Space') jeu.geste(6); else if (e.code === 'KeyO') oreilles(true); else if (acc.has(e.code)) { touches.add(e.code); clavier(); } });
  addEventListener('keyup', e => { if (etat !== 'jeu' || finVue) return; if (e.code === 'Space') { e.preventDefault(); jeu.geste(7); } else if (e.code === 'KeyO') oreilles(false); else if (acc.has(e.code)) { touches.delete(e.code); clavier(); } else if (e.code === 'ArrowDown') crans(0); });
  addEventListener('contextmenu', e => { if (!e.target.closest?.('#pseudo')) e.preventDefault(); }); /* coller son code */ addEventListener('blur', relacher);
}

// ---- boucle
let avant = 0, hudT = 0;
const jourDe = t => { const S = ['matin', 'midi', 'soir'], u = t / 75 + .45, i = Math.floor(u); return { a: S[mod(i, 3)], b: S[mod(i + 1, 3)], k: st01(.55, 1, u - i) }; };
/** L'aile de l'accueil flotte sans simulation. */
function flotter(dt) {
  T += dt; const v = jeu.v; v.x += v.v * dt; v.h += (clamp(jeu.monde.sol(v.x) * .4 + 215 + Math.sin(T * .35) * 22, 0, 400) - v.h) * dt; v.tang = Math.sin(T * .7) * .08; jeu.monde.maj(dt, v.x, T); scene.camera(v, jeu.monde, dt, true);
}
const peindre = o => { const menu = etat === 'accueil'; scene.dessiner(menu ? jeu : vol, menu ? T : horloge.t, { menu, detail, jour: mode === 'balade' || menu ? jourDe(menu ? T : jeu.v.reel) : null, ...o }); };
function boucle(ms) {
  requestAnimationFrame(boucle); const reel = ms - avant; avant = ms; if (etat === 'charge' || !scene) return; const dt = Math.min(.1, reel / 1000);
  if (etat === 'accueil') for (let reste = dt; reste > 0; reste -= 1 / 45) flotter(Math.min(reste, 1 / 45));
  if (etat === 'jeu') { const loin = jeu.v.max; horloge.avancer(dt); if (!jeu.v.remorque) franchis(fanions, loin, jeu.v.max).forEach(saluer); scene.camera(horloge.vue, jeu.monde, dt); const p = scene.foudre(jeu.v, dt); if (p != null) son.tonnerre(p); }
  if (etat === 'jeu' && retenu && !jeu.cmd.oreilles) crans(retenu); // oreilles rouvertes, par le pouce ou par une fermeture : le frein encore tenu agit
  if (etat === 'jeu' || etat === 'accueil') { if (jeu.cmd.frein !== +$('jauge').dataset.cran) ui.cran(jeu.cmd.frein); }
  peindre();
  if (etat === 'jeu') { if (ms - hudT > 120) { hudT = ms; ui.hud(jeu); } if (jeu.v.ph === 'vol') son.voler(jeu.v); const f = jeu.v.fin; if (f && !finVue && jeu.v.tl > (f.ok ? 2.4 : f.lieu === 'orage' ? 1.3 : jeu.v.roule ? 3.2 : 2.5)) { finVue = true; relacher(); encaisser(); $('fin').dataset.cote = scene.ecran(jeu.v.x, 0)[0] < W / 2 ? 'droit' : 'gauche'; ui.fin(jeu, !jeu.essai && noterVol(mode, jeu.couple, f).record); annoncerRang(publier(f)); } }
  if (reel < 500) mesurer(reel);
}

// ---- réglages, installation
/** Cocher la case fait vibrer tout de suite. Le navigateur ne dit pas si Android a bloqué la vibration : on donne les causes. */
function essayerVibreur() { $('aide-vib').textContent = !reglages.vib ? '' : son.vibrer(200) ? 'Rien senti ? Touche le « i » à côté de Vibrations.' : 'Ce navigateur ne sait pas faire vibrer le téléphone. Sur Android, essaie Chrome.'; }
// Android ne laisse pas une page ouvrir l'écran du vibreur : on ouvre celui du son, juste au-dessus. S'il refuse aussi, la page reste visible et on le dit.
$('b-info-vib').onclick = () => { $('info-vib-etat').textContent = ''; $('ouvrir-son').hidden = !/Android/.test(navigator.userAgent); $('info-vib').showModal(); }; $('fermer-info-vib').onclick = () => $('info-vib').close();
$('ouvrir-son').onclick = () => { $('info-vib-etat').textContent = ''; location.href = 'intent:#Intent;action=android.settings.SOUND_SETTINGS;end'; setTimeout(() => { if (!document.hidden && document.hasFocus()) $('info-vib-etat').textContent = 'Ton téléphone ne laisse pas le jeu ouvrir ses réglages : ouvre-les à la main.'; }, 1500); };
function appliquer() { document.body.dataset.mains = reglages.mains; son.regler(reglages.son, reglages.vib); ui.garder(); }
for (const [id, k] of [['r-son', 'son'], ['r-vib', 'vib'], ['r-jauge', 'jauge']]) { $(id).checked = reglages[k]; $(id).onchange = e => { reglages[k] = e.target.checked; appliquer(); if (k === 'vib') essayerVibreur(); }; }
$('r-mains').value = reglages.mains; $('r-mains').onchange = e => { reglages.mains = e.target.value; appliquer(); }; $('r-qualite').value = reglages.qualite; $('r-qualite').onchange = e => { reglages.qualite = e.target.value; appliquer(); qualite(); taille(); };
const ouvrir = n => { etat = etat === 'accueil' ? 'accueil' : etat; ui.ecran(n); };
$('b-hangar').onclick = () => { comptoir.ouvrir(); ouvrir('hangar'); }; $('quitter-hangar').onclick = () => { comptoir.fermer(); ui.ecran('accueil'); echanger(); };
$('b-scores').onclick = () => { carnet.ouvrir(mode, coupleDe(hangar.porte())); ouvrir('scores'); }; $('b-aide').onclick = () => { ouvrir('aide'); $('aide-txt').scrollTop = 0; }; $('b-reglages').onclick = () => { $('infos').textContent = `Version ${VERSION}. Affichage ${R.genre}, ${niv ? 'allégé' : 'pleine finesse'}. ${isSecureContext ? 'Installation possible à cette adresse.' : 'Installation impossible à cette adresse : il faut https ou localhost.'}`; $('aide-vib').textContent = ''; pseudo.ouvrirReglages(echanger); ouvrir('reglages'); };
document.querySelectorAll('.retour').forEach(b => b.onclick = () => ui.ecran(b.dataset.vers || 'accueil')); $('b-credits').onclick = () => { ouvrir('credits'); $('credits').scrollTop = 0; }; document.querySelectorAll('.menu').forEach(b => b.onclick = accueil);
$('m-arcade').onclick = () => lancer('arcade'); $('m-balade').onclick = () => lancer('balade'); $('b-pause').onclick = pause; $('reprendre').onclick = reprendre; $('recommencer').onclick = () => lancer(mode); $('rejouer').onclick = rejouer;
$('recharger').onclick = () => reparer().catch(() => { $('infos').textContent = 'Pas de réseau : rien n’a été effacé.'; });
/** Version locale seulement : un bouton (ou la touche H) pour gagner de la hauteur en vol. Le vol devient un essai : ni score, ni record, ni envoi. */
if (VERSION === 'dev') {
  const b = document.createElement('button'), monter = () => { if (etat !== 'jeu' || jeu.v.ph !== 'vol') return; jeu.essai = jeu.v.remorque = true; jeu.v.h += 135; horloge.caler(); };
  b.id = 'essai-hauteur'; b.type = 'button'; b.textContent = '+200 m'; b.setAttribute('style', 'position:absolute;left:calc(50% + 40px);top:max(6px,env(safe-area-inset-top));height:44px;min-height:0;padding:0 12px;font-size:16px;pointer-events:auto;touch-action:manipulation;background:rgba(255,250,240,.8)');
  b.addEventListener('pointerdown', e => { e.preventDefault(); monter(); }); addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat) monter(); }); $('b-pause').parentElement.after(b);
  new MutationObserver(() => { b.hidden = document.body.dataset.ecran !== 'jeu'; }).observe(document.body, { attributes: true, attributeFilter: ['data-ecran'] });
}
let invite = null; const installe = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone; $('b-installer').hidden = installe;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; }); addEventListener('appinstalled', () => { $('b-installer').hidden = true; $('conseil').textContent = 'Installé. Tu peux lancer le jeu depuis l’écran d’accueil.'; });
$('b-installer').onclick = async () => { if (invite) { const i = invite; invite = null; await i.prompt(); return; } $('conseil').textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'Dans Safari : bouton Partager, puis « Sur l’écran d’accueil ».' : !isSecureContext ? 'Le téléphone refuse l’installation depuis une adresse sans https.' : 'Ouvre le menu du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».'; };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (etat === 'jeu') encaisser(); pause(); son.taire(); } }); addEventListener('resize', taille);
ecranJeu.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); scene = null; }); ecranJeu.addEventListener('webglcontextrestored', () => monter().catch(echec)); // Android reprend la mémoire graphique en arrière-plan
/** Repart d'une page neuve. Rien n'est effacé tant que le réseau n'a pas répondu ; plumes et records restent. */
async function reparer() {
  const r = await fetch('index.html?neuf=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('page ' + r.status);
  try { for (const k of await caches.keys()) if (k.startsWith('saute-nuage-')) await caches.delete(k); await (await navigator.serviceWorker.getRegistration())?.unregister(); } catch { /* rien à vider */ }
  location.replace(location.pathname + '?neuf=' + Date.now());
}
const echec = async e => {
  console.error(e); $('attente').classList.remove('fini'); const dire = t => { $('quoi').textContent = t; };
  let premier = false; try { premier = !sessionStorage.getItem('saute-nuage.repare'); sessionStorage.setItem('saute-nuage.repare', '1'); } catch { /* pas de mémoire : réparation au toucher */ }
  $('attente').onclick = () => { dire('Je recharge le jeu'); reparer().catch(() => dire('Pas de réseau. Vérifie la connexion, puis touche l’écran.')); };
  if (premier) { dire('Je recharge le jeu'); await reparer().catch(() => dire('Pas de réseau. Vérifie la connexion, puis touche l’écran.')); } else dire(`Le jeu n’a pas démarré. Touche l’écran pour réessayer. (${VERSION} : ${String(e?.message || e).slice(0, 80)})`);
};

async function demarrer() {
  appliquer(); qualite(); avance(.03); const r = await fetch('img/index-7cf8e97.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('index ' + r.status); ix = await r.json(); $('titre').src = `img/titre.webp?v=${ix.v}`; ui.preparer(ix, `img/objets.webp?v=${ix.v}`); comptoir.preparer(ix, `img/etal.webp?v=${ix.v}`, p => habiller(p));
  await monter(); enligne.relireIdentite(); accueil(); try { sessionStorage.removeItem('saute-nuage.repare'); } catch { /* sans importance */ } $('attente').classList.add('fini'); requestAnimationFrame(boucle);
  // la tenue portée est gardée pour les vols sans réseau, même après une mise à jour
  const retenir = () => { const p = planchesDe(hangar.porte()); for (const n of [...[...p.voile, ...p.pilote].map(n => n + '.webp'), nomTenue(hangar.porte(), 'voile') + '.json', nomTenue(hangar.porte(), 'pilote') + '.json']) fetch(`img/${n}?v=${ix.v}`).catch(() => {}); };
  if (VERSION !== 'dev' && isSecureContext && 'serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', retenir);
  if (isSecureContext && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('hors connexion indisponible', e));
}
window.__jeu = { hangar, get jeu() { return jeu; }, get etat() { return etat; }, get scene() { return scene; }, get R() { return R; }, get niv() { return niv; }, get ix() { return ix; }, avancer(n = 1) { while (n-- > 0) jeu.avancer(); horloge?.caler(); }, lancer, creerVol, dessiner: peindre };
demarrer().catch(echec);
