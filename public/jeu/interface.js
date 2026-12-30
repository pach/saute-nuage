// Tout ce qui est texte, bouton ou panneau. Le jeu n'y touche que par ces fonctions.
import { clamp, memoire } from './outils.js';
import { CRANS } from './vol.js';
import { BONUS } from './monde.js';
import { plumes } from './hangar.js';
import { meilleurs, meilleureDistance, ancienRecord } from './scores.js';

export const $ = id => document.getElementById(id);
export const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
const temps = s => s < 60 ? Math.floor(s) + ' s' : Math.floor(s / 60) + ' min ' + String(Math.floor(s % 60)).padStart(2, '0');
const poser = (e, t) => { if (e.textContent !== t) e.textContent = t; }, voir = (e, oui) => { if (e.hidden === !!oui) e.hidden = !oui; };
let objets = null, src = '';

/** Petite image tirée de la planche des objets. */
export function vignette(e, k, z = .5) { const q = objets[k]; Object.assign(e.style, { width: q[2] * z + 'px', height: q[3] * z + 'px', background: `url("${src}") ${-q[0] * z}px ${-q[1] * z}px / ${2048 * z}px auto no-repeat` }); return e; }

export const reglages = { son: true, vib: true, mains: 'droite', qualite: 'auto', jauge: true, ...memoire.lire('reglages', {}) };
export const garder = () => memoire.ecrire('reglages', reglages);
export const libelleRecord = r => `Record ${r.total} points` + (r.km ? `, ${nb(r.km)} km` : '');
/** Sous chaque bouton de mode : le meilleur résultat toutes ailes confondues, l'ancien record tant qu'il n'est pas battu, sinon une invitation. */
export function texteAccueil(mode) {
  const [r] = meilleurs(mode, '*'), a = ancienRecord()?.[mode], km = (meilleureDistance(mode, '*')?.metres ?? 0) / 1000;
  if (mode === 'arcade') return a?.total > (r?.points ?? 0) ? 'Ancien r' + libelleRecord(a).slice(1) : r ? libelleRecord({ total: r.points, km }) : 'File devant l’orage, enchaîne les figures';
  return a?.km > km ? `Ancien record ${temps(a.temps)}, ${nb(a.km)} km` : r ? `Plus long vol ${temps(r.temps)}, ${nb(km)} km` : 'Sans orage ni score, le temps de voler';
}
export function montrerRecords() { for (const m of ['arcade', 'balade']) poser($('rec-' + m), texteAccueil(m)); }

export function preparer(ix, adresse) {
  objets = ix.objets; src = adresse; document.querySelectorAll('[data-objet]').forEach(e => vignette(e, e.dataset.objet, +e.dataset.z || .5));
  if (!$('actifs').children.length) for (const k of ['bulle', 'vent', 'aimant', 'secours']) { const d = document.createElement('div'); d.id = 'actif-' + k; d.hidden = true; const i = document.createElement('i'), b = document.createElement('b'); vignette(i, 'b-' + k, .3); d.append(i, b); $('actifs').append(d); }
}

export function ecran(nom) { document.body.dataset.ecran = nom; for (const k of ['accueil', 'pause', 'fin', 'aide', 'reglages', 'credits', 'hangar', 'scores', 'pseudo']) voir($(k), nom === k); voir($('hud'), ['jeu', 'pause', 'fin'].includes(nom)); voir($('cmds'), nom === 'jeu'); voir($('b-pause'), nom === 'jeu'); }

const PLEIN = 5; // m/s au bout de la jauge
/** Visible en vol avec ou sans le son, selon son propre réglage ; rouge là où le son donne l’alarme. */
function jaugeVario(m, vol) { const e = $('jauge-vario'), oui = vol && reglages.jauge; voir(e, oui); if (!oui) return; e.className = m > .1 ? 'monte' : m < -3.4 ? 'chute' : ''; e.firstElementChild.style.transform = `scaleX(${clamp(m / PLEIN, -1, 1).toFixed(2)})`; }

export function hud(jeu) {
  const { v, monde } = jeu, arcade = v.mode === 'arcade', vol = v.ph === 'vol' || v.ph === 'treuil';
  poser($('score'), arcade ? String(jeu.total()) : nb(jeu.km()) + ' km'); poser($('sous-score'), arcade ? nb(jeu.km()) + ' km' : v.plumes + (v.plumes > 1 ? ' plumes' : ' plume'));
  const m = -v.vs / 8; voir($('instruments'), vol); jaugeVario(m, vol); if (vol) { poser($('vario'), (m < 0 ? '−' : '+') + nb(Math.abs(m)) + ' m/s'); $('vario').className = m > .1 ? 'monte' : ''; poser($('hauteur'), Math.round(Math.max(0, v.h - monde.sol(v.x)) * 1.5) + ' m'); poser($('vitesse'), Math.round(v.v * .6) + ' km/h'); const w = monde.vent; poser($('brise'), Math.abs(w) < .15 ? 'Sans vent' : w < 0 ? '← Vent' : 'Vent →'); }
  voir($('orage'), v.orage != null && v.ph === 'vol'); if (v.orage != null) { const d = v.x - v.orage; poser($('orage'), 'Orage à ' + Math.max(0, Math.round(d * .25) * 10) + ' m'); $('orage').classList.toggle('pres', d < 350); }
  poser($('message'), v.msg); voir($('combo'), arcade && v.combo > 1); poser($('combo'), '×' + v.combo); $('combo').style.opacity = clamp(v.comboT / 2, .25, 1);
  for (const k of ['bulle', 'vent', 'aimant', 'secours']) { const e = $('actif-' + k); voir(e, v[k] > 0); poser(e.lastChild, k === 'secours' ? '' : String(Math.ceil(v[k]))); }
  poser($('acc').firstElementChild, vol || v.fin ? 'Accélérer' : 'Courir'); $('acc').classList.toggle('curseur', vol || !!v.fin); for (const k of ['tourner', 'oreilles']) $(k).classList.toggle('eteint', v.ph !== 'vol'); oreilles(jeu.cmd.oreilles);
}
export function cran(n) { const j = $('jauge'); if (j.dataset.cran === String(n)) return; j.dataset.cran = n; j.setAttribute('aria-valuenow', n); j.setAttribute('aria-valuetext', CRANS[n].nom); $('poignee').style.transform = `translateY(${n * 100}%)`; poser($('nom-cran'), CRANS[n].nom); }
export function oreilles(oui) { const b = $('oreilles'), s = String(oui); if (b.getAttribute('aria-pressed') !== s) b.setAttribute('aria-pressed', s); $('frein').classList.toggle('eteint', oui); $('jauge').setAttribute('aria-disabled', s); }
/** n : 0 lâché, 1 et 2 pour les barreaux. */
export function barreau(n) { $('acc').dataset.barreau = n; $('acc').classList.toggle('bas', n > 0); }

let tour = 0; const lot = [];
export function annonce(txt, sorte = '') { const z = $('annonces'); let e = lot[tour]; if (!e) { e = lot[tour] = document.createElement('p'); z.append(e); } tour = (tour + 1) % 3; if (sorte.includes('longue')) for (const q of lot) if (q) q.className = ''; e.className = ''; e.textContent = txt; void e.offsetWidth; e.className = 'vive ' + sorte; }
/** À chaque départ : sans cela, les annonces du vol d'avant se rejoueraient quand l'affichage réapparaît. */
export function effacerAnnonces() { for (const e of lot) { e.className = ''; e.textContent = ''; } }

export const libelleAtterrissage = f => f.lieu === 'orage' ? 'vol perdu' : f.lieu ? `crash, −${Math.round(-f.bonus * 100)} %` : f.bonus ? `+${Math.round(f.bonus * 100)} %` : 'hors terrain';
export const signe = n => (n < 0 ? '−' : '+') + Math.abs(n).toLocaleString('fr-FR');
/** Le compte des points en Arcade : [nom, précision, points]. La somme fait le total. */
export const comptePoints = (f, total) => [['Distance', `${nb(f.km, 2)} km${f.lieu ? ', non validée' : ''}`, f.distance], ['Figures et plumes', `${f.figures} et ${f.plumes}`, Math.round(f.pts)], ['Atterrissage', libelleAtterrissage(f), total - f.distance - Math.round(f.pts)]];
export function fin(jeu, neuf) {
  const f = jeu.v.fin, arcade = jeu.v.mode === 'arcade'; poser($('fin-titre'), f.titre); $('fin-titre').className = f.ok ? 'bien' : 'mal'; poser($('fin-txt'), f.txt);
  poser($('fin-total'), arcade ? f.total + ' points' : nb(f.km, 2) + ' km'); const l = arcade ? comptePoints(f, f.total) : [['Temps de vol', temps(f.temps), ''], ['Plumes', String(f.plumes), ''], ['Figures', String(f.figures), ''], ...(f.valide ? [] : [['Record', f.ok ? 'vol au treuil, non compté' : 'distance non validée', '']])];
  $('fin-lignes').replaceChildren(...l.map(q => { const tr = document.createElement('tr'); q.forEach((t, i) => { const c = document.createElement(i ? 'td' : 'th'); c.textContent = typeof t === 'number' ? signe(t) : t; tr.append(c); }); return tr; }));
  poser($('fin-bourse').lastChild, f.plumes ? `+${f.plumes}, ${plumes()} au hangar` : `${plumes()} au hangar`); voir($('fin-record'), neuf); poser($('rejouer'), arcade ? 'Rejouer' : 'Redécoller au treuil'); ecran('fin');
}

// ---- en ligne
const QUAND = { jour: 'aujourd’hui', semaine: 'de la semaine', toujours: 'de tous les temps' };
/** La meilleure place prise par le vol : « 3e aujourd’hui avec ce couple ». */
export const phraseRang = ({ rang, qui, nom, quand, toutes }) => `${rang === 1 ? '1er' : rang + 'e'} ${qui === 'club' ? `du club ${nom} ` : ''}${QUAND[quand]}${toutes ? ', toutes ailes' : ' avec ce couple'}`;
const MESSAGES = {
  'cle-invalide': 'Ce code n’est pas complet : il compte 20 lettres et chiffres.', 'pseudo-invalide': 'De 3 à 16 lettres ou chiffres, avec des espaces, points ou tirets si tu veux.', 'pseudo-interdit': 'Ce pseudo n’est pas accepté. Choisis-en un autre.', 'pseudo-pris': 'Ce pseudo est déjà pris.',
  inconnu: 'Aucun pseudo ne correspond à ce code.', version: 'Mets le jeu à jour pour publier tes scores.', reseau: 'Pas de réseau. Réessaie plus tard.', different: 'Vol refusé : le serveur trouve un autre résultat.', panne: 'La vérification n’a pas abouti. Ce vol reste sur ton téléphone.',
  copie: 'Vol refusé : il a déjà été envoyé par quelqu’un d’autre.', invalide: 'Vol refusé : il est illisible.', lourd: 'Ce vol est trop long pour être publié.', trop: 'Beaucoup de vols en une heure : la suite partira plus tard.', 'serveur-ancien': 'Le serveur se met à jour : ton vol partira plus tard.', perdu: 'Vol refusé : sa distance n’est pas validée.', inacheve: 'Vol refusé : le serveur n’en trouve pas la fin.',
};
export const message = code => MESSAGES[code] ?? 'Le serveur a eu un souci. Réessaie plus tard.';
/** La ligne du classement sous le bilan ; vide sans réseau. */
export function rang(texte) { voir($('fin-rang'), texte); poser($('fin-rang'), texte); }
export { BONUS };
