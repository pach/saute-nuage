// L'écran du pseudo : le choisir, noter son code, le reprendre sur un autre téléphone, tout effacer. Une seule feuille, un état à la fois.
import { $, ecran, message } from './interface.js';
import * as enligne from './enligne.js';
let envoi = null; // l'action de la touche Entrée

/** actions : [texte, fonction], la première est la principale. Une fonction qui échoue montre sa raison et laisse la feuille ouverte. */
function montrer({ titre, texte, champ, code = '', actions }) {
  $('pseudo-titre').textContent = titre; $('pseudo-txt').textContent = texte; $('pseudo-code').textContent = code; $('pseudo-erreur').textContent = ''; const c = $('pseudo-champ'); c.hidden = !champ; c.value = champ?.valeur ?? ''; c.maxLength = champ?.maxi ?? 16; c.setAttribute('aria-label', champ?.nom ?? '');
  const lancer = async f => { const l = [...$('pseudo-actions').children]; $('pseudo-erreur').textContent = ''; for (const b of l) b.disabled = true; try { await f(); } catch (e) { $('pseudo-erreur').textContent = message(e.code); } finally { for (const b of l) b.disabled = false; } };
  $('pseudo-actions').replaceChildren(...actions.map(([t, f], i) => { const b = document.createElement('button'); b.type = i ? 'button' : 'submit'; b.textContent = t; if (!i) b.className = 'principal'; else b.onclick = () => lancer(f); return b; })); envoi = () => lancer(actions[0][1]);
  ecran('pseudo'); $('pseudo').scrollTop = 0; if (champ) c.focus(); else $('pseudo-actions').firstChild.focus();
}
$('form-pseudo').onsubmit = e => { e.preventDefault(); if (!$('pseudo-actions').firstChild?.disabled) envoi?.(); };

async function copier() {
  try { await navigator.clipboard.writeText(enligne.code()); $('pseudo-txt').textContent = 'Copié. Garde-le en lieu sûr.'; }
  catch { const s = getSelection(); s.removeAllRanges(); const z = document.createRange(); z.selectNodeContents($('pseudo-code')); s.addRange(z); $('pseudo-txt').textContent = 'Copie impossible ici : le code est sélectionné, note-le.'; } // sans https, pas de presse-papiers
}
const montrerCode = (titre, texte, suite) => montrer({ titre, texte, code: enligne.code(), actions: [['Continuer', suite], ['Copier', copier]] });

function choisir(suite, refuser) {
  const moi = enligne.identite();
  montrer({
    titre: moi ? 'Changer de pseudo' : 'Ton pseudo', champ: { nom: 'Pseudo', maxi: 16, valeur: moi?.pseudo },
    texte: moi ? 'Il changera aussi dans les classements.' : 'Ton pseudo et tes meilleurs vols seront visibles de tous. Pas d’e-mail, pas de mot de passe. Les données sont gardées en Irlande, chez Convex. Tu peux tout effacer dans les réglages.',
    actions: [[moi ? 'Changer' : 'Publier', async () => { await enligne.nommer($('pseudo-champ').value); if (moi) return suite(); montrerCode('Note ton code de récupération', 'Il te rendra ton pseudo sur un autre téléphone, ou si tu vides ton navigateur. Ne le donne à personne.', suite); }],
      ...(refuser ? [['Rester en local', () => { enligne.refuserPseudo(); suite(); }]] : [['Annuler', suite]]), ...(moi ? [] : [['J’ai déjà un pseudo', () => reprendre(suite, () => choisir(suite, refuser))]])],
  });
}
function reprendre(suite, retour = suite) {
  const saisir = () => montrer({ titre: 'Reprendre ton pseudo', texte: 'Écris ton code de récupération. Sur ton autre téléphone : Réglages, « Voir mon code ».', champ: { nom: 'Code de récupération', maxi: 40 }, actions: [['Reprendre', async () => { await enligne.recuperer($('pseudo-champ').value); suite(); }], ['Retour', retour]] });
  const moi = enligne.identite(); if (!moi) return saisir(); montrer({ titre: `Quitter « ${moi.pseudo} » ?`, texte: 'Sans ton code, ce pseudo sera perdu.', code: enligne.code(), actions: [['Continuer', saisir], ['Annuler', retour]] });
}
const effacer = suite => montrer({ titre: 'Effacer tes données en ligne ?', texte: 'Pseudo, scores et classements seront supprimés. Tes résultats restent sur ce téléphone.', actions: [['Annuler', suite], ['Tout effacer', async () => { await enligne.effacer(); suite(); }]] });

/** Au premier envoi, depuis le panneau de fin. */
export const demander = suite => choisir(suite, true);
/** Remplit la partie « En ligne » des réglages. apres : quand l'identité a pu changer. */
let apres = () => {};
export function ouvrirReglages(suite) {
  if (suite) apres = suite; const moi = enligne.identite(); $('qui-suis-je').textContent = moi ? `En ligne sous le pseudo « ${moi.pseudo} »` : 'En ligne : pas de pseudo, tes vols restent sur ce téléphone.'; $('changer-pseudo').textContent = moi ? 'Changer' : 'Choisir un pseudo'; for (const id of ['voir-code', 'effacer-ligne']) $(id).hidden = !moi;
}
const revenir = () => { ouvrirReglages(); ecran('reglages'); apres(); };
$('changer-pseudo').onclick = () => choisir(revenir, false); $('reprendre-pseudo').onclick = () => reprendre(revenir); $('effacer-ligne').onclick = () => effacer(revenir);
$('voir-code').onclick = () => montrerCode('Ton code de récupération', 'Il rend ton pseudo sur un autre téléphone. Ne le donne à personne.', revenir);
