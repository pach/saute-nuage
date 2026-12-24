// Tout ce qui est texte, bouton ou panneau. Le jeu n'y touche que par ces fonctions.
import { clamp, memoire } from './outils.js';
import { CRANS } from './vol.js';
import { BONUS } from './monde.js';
import { plumes } from './hangar.js';

export const $ = id => document.getElementById(id);
const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
const temps = s => s < 60 ? Math.floor(s) + ' s' : Math.floor(s / 60) + ' min ' + String(Math.floor(s % 60)).padStart(2, '0');
const poser = (e, t) => { if (e.textContent !== t) e.textContent = t; }, voir = (e, oui) => { if (e.hidden === !!oui) e.hidden = !oui; };
let objets = null, src = '';

/** Petite image tirée de la planche des objets. */
export function vignette(e, k, z = .5) { const q = objets[k]; Object.assign(e.style, { width: q[2] * z + 'px', height: q[3] * z + 'px', background: `url("${src}") ${-q[0] * z}px ${-q[1] * z}px / ${2048 * z}px auto no-repeat` }); return e; }

export const reglages = { son: true, vib: true, mains: 'droite', qualite: 'auto', fps: false, ...memoire.lire('reglages', {}) };
export const garder = () => memoire.ecrire('reglages', reglages);
export const records = () => memoire.lire('records', { arcade: { total: 0, km: 0 }, balade: { temps: 0, km: 0 } });
/** La distance ne compte qu'après un posé réussi (fin.valide) ; le score d'Arcade survit à un crash. */
export function noterRecord(mode, fin) {
  const r = records(), q = r[mode]; let neuf = false;
  if (mode === 'arcade') { neuf = fin.total > q.total; q.total = Math.max(q.total, fin.total); if (fin.valide) q.km = Math.max(q.km, fin.km); } else if (fin.valide) { neuf = fin.km > q.km + .01; q.km = Math.max(q.km, fin.km); q.temps = Math.max(q.temps, fin.temps); }
  memoire.ecrire('records', r); return neuf;
}
export const libelleRecord = r => `Record ${r.total} points` + (r.km ? `, ${nb(r.km)} km` : '');
export function montrerRecords() { const r = records(); poser($('rec-arcade'), r.arcade.total ? libelleRecord(r.arcade) : 'File devant l’orage, enchaîne les figures'); poser($('rec-balade'), r.balade.km ? `Plus long vol ${temps(r.balade.temps)}, ${nb(r.balade.km)} km` : 'Sans orage ni score, le temps de voler'); }

export function preparer(ix, adresse) {
  objets = ix.objets; src = adresse; document.querySelectorAll('[data-objet]').forEach(e => vignette(e, e.dataset.objet, +e.dataset.z || .5));
  if (!$('actifs').children.length) for (const k of ['bulle', 'vent', 'aimant', 'secours']) { const d = document.createElement('div'); d.id = 'actif-' + k; d.hidden = true; const i = document.createElement('i'), b = document.createElement('b'); vignette(i, 'b-' + k, .3); d.append(i, b); $('actifs').append(d); }
}

export function ecran(nom) { document.body.dataset.ecran = nom; for (const k of ['accueil', 'pause', 'fin', 'aide', 'reglages', 'hangar']) voir($(k), nom === k); voir($('hud'), ['jeu', 'pause', 'fin'].includes(nom)); voir($('cmds'), nom === 'jeu'); voir($('b-pause'), nom === 'jeu'); }

export function hud(jeu) {
  const { v, monde } = jeu, arcade = v.mode === 'arcade', vol = v.ph === 'vol' || v.ph === 'treuil';
  poser($('score'), arcade ? String(jeu.total()) : nb(jeu.km()) + ' km'); poser($('sous-score'), arcade ? nb(jeu.km()) + ' km' : v.plumes + (v.plumes > 1 ? ' plumes' : ' plume'));
  voir($('instruments'), vol); if (vol) { const m = -v.vs / 8; poser($('vario'), (m < 0 ? '−' : '+') + nb(Math.abs(m)) + ' m/s'); $('vario').className = m > .1 ? 'monte' : ''; poser($('hauteur'), Math.round(Math.max(0, v.h - monde.sol(v.x)) * 1.5) + ' m'); poser($('vitesse'), Math.round(v.v * .6) + ' km/h'); const w = monde.vent; poser($('brise'), Math.abs(w) < .15 ? 'Sans vent' : w < 0 ? '← Vent' : 'Vent →'); }
  voir($('orage'), v.orage != null && v.ph === 'vol'); if (v.orage != null) { const d = v.x - v.orage; poser($('orage'), 'Orage à ' + Math.max(0, Math.round(d * .25) * 10) + ' m'); $('orage').classList.toggle('pres', d < 350); }
  poser($('message'), v.msg); voir($('combo'), arcade && v.combo > 1); poser($('combo'), '×' + v.combo); $('combo').style.opacity = clamp(v.comboT / 2, .25, 1);
  for (const k of ['bulle', 'vent', 'aimant', 'secours']) { const e = $('actif-' + k); voir(e, v[k] > 0); poser(e.lastChild, k === 'secours' ? '' : String(Math.ceil(v[k]))); }
  poser($('acc').firstElementChild, vol || v.fin ? 'Accélérer' : 'Courir'); $('tourner').classList.toggle('eteint', v.ph !== 'vol');
}
export function cran(n) { const j = $('jauge'); if (j.dataset.cran === String(n)) return; j.dataset.cran = n; j.setAttribute('aria-valuenow', n); j.setAttribute('aria-valuetext', CRANS[n].nom); $('poignee').style.transform = `translateY(${n * 100}%)`; poser($('nom-cran'), CRANS[n].nom); }

let tour = 0; const lot = [];
export function annonce(txt, sorte = '') { const z = $('annonces'); let e = lot[tour]; if (!e) { e = lot[tour] = document.createElement('p'); z.append(e); } tour = (tour + 1) % 3; if (sorte.includes('longue')) for (const q of lot) if (q) q.className = ''; e.className = ''; e.textContent = txt; void e.offsetWidth; e.className = 'vive ' + sorte; }

export const libelleAtterrissage = f => f.lieu === 'orage' ? 'vol perdu' : f.lieu ? `crash, −${Math.round(-f.bonus * 100)} %` : f.bonus ? `+${Math.round(f.bonus * 100)} %` : 'hors terrain';
export function fin(jeu, neuf) {
  const f = jeu.v.fin, arcade = jeu.v.mode === 'arcade'; poser($('fin-titre'), f.titre); $('fin-titre').className = f.ok ? 'bien' : 'mal'; poser($('fin-txt'), f.txt);
  poser($('fin-total'), arcade ? f.total + ' points' : nb(f.km, 2) + ' km'); const l = arcade ? [['Distance', `${nb(f.km, 2)} km${f.valide ? '' : ', non validée'}`, f.distance], ['Figures et plumes', `${f.figures} et ${f.plumes}`, Math.round(f.pts)], ['Atterrissage', libelleAtterrissage(f), f.total - f.distance - Math.round(f.pts)]] : [['Temps de vol', temps(f.temps), ''], ['Plumes', String(f.plumes), ''], ['Figures', String(f.figures), ''], ...(f.valide ? [] : [['Record', f.ok ? 'vol au treuil, non compté' : 'distance non validée', '']])];
  $('fin-lignes').replaceChildren(...l.map(q => { const tr = document.createElement('tr'); q.forEach((t, i) => { const c = document.createElement(i ? 'td' : 'th'); c.textContent = typeof t === 'number' ? (t < 0 ? '−' : '+') + Math.abs(t) : t; tr.append(c); }); return tr; }));
  poser($('fin-bourse').lastChild, f.plumes ? `+${f.plumes}, ${plumes()} au hangar` : `${plumes()} au hangar`); voir($('fin-record'), neuf); poser($('rejouer'), arcade ? 'Rejouer' : 'Redécoller au treuil'); ecran('fin');
}
export { BONUS };
