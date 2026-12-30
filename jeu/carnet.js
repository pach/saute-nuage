// L'écran Scores : les vols du joueur gardés sur ce téléphone, ou les classements de tout le monde. Un pseudo vient d'un inconnu : toujours textContent.
import { $, nb, message, signe, comptePoints } from './interface.js';
import { AILES, SELLETTES, COUPLES } from './ailes.js';
import { meilleurs, couplesVoles, ancienRecord, attente } from './scores.js';
import { periodeDe } from './dates.js';
import * as enligne from './enligne.js';
let mode = 'arcade', couple = '', qui = 'moi', quand = 'toujours', demande = 0;
const el = (n, t, c) => { const e = document.createElement(n); if (t != null) e.textContent = t; if (c) e.className = c; return e; };
const nom = c => { const [v, s] = c.split('+'); return AILES[v] && SELLETTES[s] ? `${AILES[v].nom} + ${SELLETTES[s].nom}` : c; }, points = n => n.toLocaleString('fr-FR'), jour = d => Number.isFinite(d) ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
const heure = d => { const q = new Date(d); return `${jour(d)} à ${q.getHours()} h ${String(q.getMinutes()).padStart(2, '0')}`; };

/** Ouvre sur le mode demandé, toujours toutes ailes et tous les temps d'abord. c : le couple porté. Dans la liste : toutes ailes, celles déjà essayées, puis les autres. */
export function ouvrir(m, c) {
  mode = m; couple = '*'; quand = 'toujours'; qui = enligne.identite() ? 'tous' : 'moi'; const miens = couplesVoles(); if (!miens.includes(c)) miens.unshift(c);
  const option = k => { const o = el('option', nom(k)); o.value = k; return o; }, groupe = (t, l) => { const g = el('optgroup'); g.label = t; g.append(...l.map(option)); return g; }, toutes = el('option', 'Toutes ailes'); toutes.value = '*';
  $('couple-scores').replaceChildren(toutes, groupe('Mes ailes', miens), groupe('Les autres', COUPLES.filter(k => !miens.includes(k)))); $('couple-scores').value = couple; montrer();
}

function montrer() {
  const n = ++demande; for (const [id, k, v] of [['modes', 'mode', mode], ['qui', 'qui', qui], ['quand', 'quand', quand]]) document.querySelectorAll(`#${id}-scores button`).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === v)); $('scores').dataset.qui = qui;
  $('col-pseudo').hidden = qui === 'moi'; $('col-date').hidden = qui !== 'moi'; $('col-points').hidden = $('col-detail').hidden = mode !== 'arcade'; $('col-rang').textContent = qui === 'moi' ? 'Place' : 'Rang'; remplir([], null); $('ancien-record').textContent = ''; $('etat-scores').textContent = attendus(); $('liste-scores').scrollTop = 0;
  if (qui === 'moi') mesVols(); else toutLeMonde(n);
}
function remplir(lignes, moi, vide = '') { $('table-scores').hidden = !lignes.length; $('sans-score').textContent = lignes.length ? '' : vide; $('lignes-scores').replaceChildren(...lignes); $('ma-ligne').replaceChildren(...(moi ? [moi] : [])); }
/** Un toucher sur la ligne ouvre le compte des points juste en dessous, un seul à la fois. compte : vide si le vol n'en a pas gardé. */
function deplier(tr, compte) {
  const c = el('td'); tr.append(c); if (!compte.length) return tr; const b = el('button', null, 'deplier'), large = tr.children.length; b.type = 'button'; b.setAttribute('aria-label', 'Détail des points'); b.setAttribute('aria-expanded', false); c.append(b); tr.classList.add('pliable');
  tr.onclick = () => {
    const ouvert = b.getAttribute('aria-expanded') === 'true'; document.querySelector('#table-scores .detail')?.remove(); document.querySelectorAll('#table-scores .deplier').forEach(q => q.setAttribute('aria-expanded', false)); if (ouvert) return;
    const d = el('tr', null, 'detail'), t = el('td'), dl = el('dl'); t.colSpan = large; dl.append(...compte.map(([n, p, pts]) => { const q = el('div'); q.append(el('dt', n), el('dd', p), el('dd', signe(pts))); return q; })); t.append(dl); d.append(t);
    b.setAttribute('aria-expanded', true); if (tr.parentElement.id === 'ma-ligne') tr.before(d); else tr.after(d); d.scrollIntoView({ block: 'nearest' }); // ma ligne reste collée en bas : son détail s'ouvre au-dessus
  };
  return tr;
}
/** Les vols d'avant n'ont gardé que leur total et leur distance : on montre ce qu'on sait. En ligne, un ancien crash n'a même pas sa distance : rien à montrer. */
function compteDuVol(r, valide) { if (r.detail) return comptePoints(r.detail, r.points); if (!r.metres) return []; const d = Math.round(r.metres / 10); return [['Distance', `${nb(r.metres / 1000, 2)} km${valide ? '' : ', non validée'}`, d], ['Figures, plumes et atterrissage', '', r.points - d]]; }
/** Ce qui n'est pas encore au classement. */
function attendus() {
  const n = attente().length, v = enligne.suivis().filter(s => s.etat === 'verification').length, s = n > 1 ? 's' : ''; if (enligne.choix() === 'non') return '';
  return [n && (enligne.identite() ? `${n} vol${s} attend${n > 1 ? 'ent' : ''} le réseau` : `${n} vol${s} à publier : choisis un pseudo dans les réglages`), v && `${v} vol${v > 1 ? 's' : ''} en vérification`].filter(Boolean).join(', ');
}

function mesVols() {
  const l = meilleurs(mode, couple).slice(0, 20), arcade = mode === 'arcade', a = ancienRecord()?.[mode], toutes = couple === '*';
  remplir(l.map((r, i) => { const tr = el('tr'), d = el('td', `${nb(r.metres / 1000)} km${r.valide ? '' : ', non validée'}`); if (toutes) d.append(el('small', ' · ' + nom(r.couple))); tr.append(el('th', i + 1), ...(arcade ? [el('td', points(r.points))] : []), d, el('td', jour(r.date))); return arcade ? deplier(tr, compteDuVol(r, r.valide)) : tr; }), null, toutes ? 'Pas encore de vol.' : 'Pas encore de vol avec ce couple.');
  const vieux = a && (arcade ? a.total && `${points(a.total)} points${a.km ? `, ${nb(a.km)} km` : ''}` : a.km && `${nb(a.km)} km`); $('ancien-record').textContent = vieux ? 'Ancien record : ' + vieux : '';
}

function ligne(l, mien) {
  const tr = el('tr', null, mien ? 'moi' : ''), p = el('td', l.pseudo, 'nom'); if (couple === '*') p.append(el('small', nom(l.couple)));
  tr.append(el('th', l.rang ?? 'plus de 1\u00a0000', l.rang ? '' : 'loin'), p, ...(mode === 'arcade' ? [el('td', points(l.points))] : []), el('td', l.metres ? `${nb(l.metres / 1000)} km` : 'crash')); return mode === 'arcade' ? deplier(tr, compteDuVol(l, true)) : tr;
}
async function toutLeMonde(n) {
  $('sans-score').textContent = 'Chargement'; let r; try { r = await enligne.classement({ periode: periodeDe(quand, Date.now()), mode, couple }); } catch (e) { if (n === demande) $('sans-score').textContent = e.code === 'reseau' ? 'Pas de réseau.' : message(e.code); return; } if (n !== demande) return;
  const moi = enligne.identite()?.pseudo, dedans = r.lignes.some(l => l.pseudo === moi); remplir(r.lignes.map(l => ligne(l, l.pseudo === moi)), r.moi && !dedans ? ligne(r.moi, true) : null, 'Personne encore. À toi.');
  $('etat-scores').textContent = [r.ancien && `Résultats du ${heure(r.date)}`, attendus()].filter(Boolean).join('. ');
}
const choisir = (id, f) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { f(b.dataset); montrer(); });
choisir('modes-scores', d => { mode = d.mode; }); choisir('qui-scores', d => { qui = d.qui; }); choisir('quand-scores', d => { quand = d.quand; });
$('couple-scores').onchange = e => { couple = e.target.value; montrer(); };
