// L'écran Scores : les vols du joueur gardés sur ce téléphone, par mode et par couple voile-sellette.
import { $, nb } from './interface.js';
import { AILES, SELLETTES } from './ailes.js';
import { meilleurs, couplesVoles, ancienRecord } from './scores.js';
let mode = 'arcade', couple = '';
const el = (n, t, c) => { const e = document.createElement(n); if (t != null) e.textContent = t; if (c) e.className = c; return e; };
const nom = c => { const [v, s] = c.split('+'); return `${AILES[v].nom} + ${SELLETTES[s].nom}`; }, points = n => n.toLocaleString('fr-FR'), jour = d => Number.isFinite(d) ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';

/** Ouvre le carnet sur le mode et le couple demandés ; le couple porté est toujours dans la liste. */
export function ouvrir(m, c) { mode = m; couple = c; const l = couplesVoles(); if (!l.includes(c)) l.unshift(c); $('couple-scores').replaceChildren(...l.map(k => { const o = el('option', nom(k)); o.value = k; return o; })); $('couple-scores').value = c; montrer(); }

function montrer() {
  document.querySelectorAll('#modes-scores button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  const l = meilleurs(mode, couple), arcade = mode === 'arcade', a = ancienRecord()?.[mode];
  $('table-scores').hidden = !l.length; $('sans-score').hidden = !!l.length; $('col-points').hidden = !arcade;
  $('lignes-scores').replaceChildren(...l.map((r, i) => { const tr = el('tr'); tr.append(el('th', i + 1), ...(arcade ? [el('td', points(r.points))] : []), el('td', `${nb(r.metres / 1000)} km${r.valide ? '' : ', non validée'}`), el('td', jour(r.date))); return tr; }));
  const vieux = a && (arcade ? a.total && `${points(a.total)} points${a.km ? `, ${nb(a.km)} km` : ''}` : a.km && `${nb(a.km)} km`); $('ancien-record').hidden = !vieux; $('ancien-record').textContent = vieux ? 'Ancien record : ' + vieux : '';
}
document.querySelectorAll('#modes-scores button').forEach(b => b.onclick = () => { mode = b.dataset.mode; montrer(); });
$('couple-scores').onchange = e => { couple = e.target.value; montrer(); };
