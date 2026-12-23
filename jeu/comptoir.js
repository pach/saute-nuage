// Le panneau du hangar : on touche un article, l'aile de l'accueil le porte aussitôt ; on l'achète ensuite.
import { RAYONS, NOTES, plumes, porte, possede, porter, acheter } from './hangar.js';
import { $ } from './interface.js';
let rayon = 'voile', essai = null, src = '', cases = [], essayer = async () => {}, tour = 0;
const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
const pl = n => `${n} plume${n > 1 ? 's' : ''}`;

export function preparer(ix, adresse, fn) { src = adresse; cases = ix.etal; essayer = fn; compter(); }
export function compter() { document.querySelectorAll('.bourse b').forEach(b => { b.textContent = plumes(); }); }
export function ouvrir() { essai = porte(); montrer(); }
/** En partant, l'aile reprend ce qu'elle porte vraiment. */
export function fermer() { if (!essai) return; const p = porte(), change = Object.keys(p).some(r => p[r] !== essai[r]); essai = null; tour++; if (change) essayer(p).catch(() => {}); }

function image(r, k) {
  const i = el('i'); if (r === 'couleur') { const [a, , b] = RAYONS.couleur[k].c; i.className = 'pastille'; i.style.background = `linear-gradient(115deg,${a} 0 38%,#fffaf0 38% 45%,${b} 45% 72%,#fffaf0 72% 79%,${a} 79%)`; return i; }
  i.className = 'vue'; const tout = ['voile', 'sellette', 'pilote'].flatMap(q => cases[q].map(n => q + n)), n = tout.indexOf(r + k), N = tout.length; i.style.backgroundImage = `url("${src}")`; i.style.backgroundSize = `${N * 100}% 100%`; i.style.backgroundPosition = `${n / (N - 1) * 100}% 0`; return i;
}
function montrer() {
  const defile = $('etal').scrollLeft, meme = $('etal').dataset.rayon === rayon; $('etal').dataset.rayon = rayon;
  compter(); document.querySelectorAll('#rayons button').forEach(b => b.setAttribute('aria-pressed', b.dataset.rayon === rayon));
  $('etal').replaceChildren(...Object.entries(RAYONS[rayon]).map(([k, q]) => { const b = el('button', 'article'); b.type = 'button'; b.setAttribute('aria-pressed', essai[rayon] === k); b.setAttribute('aria-label', q.nom); b.append(image(rayon, k), el('span', '', possede(rayon, k) ? (porte()[rayon] === k ? 'Porté' : 'À toi') : q.prix)); if (!possede(rayon, k)) b.classList.add('prix'); b.onclick = () => choisir(k); return b; }));
  if (meme) $('etal').scrollLeft = defile; $('etal').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  fiche();
}
function fiche(note) {
  const k = essai[rayon], q = RAYONS[rayon][k], a = possede(rayon, k), manque = q.prix - plumes(); $('article-nom').textContent = q.nom; $('article-txt').textContent = note || q.txt || 'Se met sur toutes tes voiles.';
  $('notes').hidden = !q.notes; if (q.notes) $('notes').replaceChildren(...NOTES.map((n, i) => { const li = el('li', '', n), s = el('span', 'points'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${q.notes[i]} sur 5`); for (let j = 0; j < 5; j++) s.append(el('i', j < q.notes[i] ? 'plein' : '')); li.append(s); return li; }));
  const b = $('acheter'); b.hidden = a; b.disabled = manque > 0; b.textContent = manque > 0 ? `Il te manque ${pl(manque)}` : `Acheter, ${pl(q.prix)}`;
}
async function choisir(k) {
  essai[rayon] = k; if (possede(rayon, k)) porter(rayon, k); montrer(); const n = ++tour;
  try { await essayer({ ...essai }); if (n === tour && essai) fiche(); } catch { if (n === tour && essai) fiche('Image introuvable. Vérifie la connexion, puis réessaie.'); }
}
document.querySelectorAll('#rayons button').forEach(b => b.onclick = () => { rayon = b.dataset.rayon; montrer(); });
$('acheter').onclick = () => { if (acheter(rayon, essai[rayon])) { montrer(); document.querySelector('#etal [aria-pressed=true]')?.focus(); } };
