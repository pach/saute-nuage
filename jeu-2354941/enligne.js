// Seul fichier qui parle au serveur de scores (Convex, par son interface HTTP). Sans réseau, tout échoue en silence et les vols attendent.
import { memoire } from './outils.js';
import { attente, oublier, viderAttente } from './scores.js';
/** Les adresses ne viennent jamais de l'URL de la page. EN_LIGNE est lue aussi par publier.sh ; ESSAI sert partout ailleurs que sur le site public. */
const EN_LIGNE = 'https://perfect-dodo-617.eu-west-1.convex.cloud';
const ESSAI = 'https://aromatic-capybara-139.eu-west-1.convex.cloud';
const SERVEUR = globalThis.location?.hostname === 'pach.github.io' ? EN_LIGNE : ESSAI, PATIENCE = 8000;
const LETTRES = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', CLE = /^[0-9A-HJKMNP-TV-Z]{20}$/, DIX_MINUTES = 6e5;
const objet = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};

/** Un refus attendu du serveur, 'erreur' s'il a échoué, ou 'reseau' si la réponse n'est pas la sienne. */
export class Refus extends Error { constructor(code) { super(code); this.code = code; } }
export async function appeler(genre, path, args) {
  if (!SERVEUR) throw new Refus('reseau'); const stop = new AbortController(), minuteur = setTimeout(() => stop.abort(), PATIENCE); let r;
  try { const q = await fetch(`${SERVEUR}/api/${genre}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, args, format: 'json' }), signal: stop.signal }); if (q.ok || q.status === 560) r = await q.json(); } catch { /* pas de réseau, portail Wi-Fi, trop lent */ } finally { clearTimeout(minuteur); }
  if (r?.status === 'success' && 'value' in r) return r.value; throw new Refus(r?.status === 'error' ? r.errorData?.code ?? 'erreur' : 'reseau');
}

// ---- identité : une clé secrète tirée ici ; c'est aussi le code de récupération
const lireJoueur = () => { const j = objet(memoire.lire('joueur', {})); return CLE.test(j.cle) ? j : {}; };
export function identite() { const { cle, pseudo } = lireJoueur(); return pseudo ? { cle, pseudo } : null; }
export const code = () => (identite()?.cle ?? '').replace(/.{4}(?=.)/g, '$&-');
export const choix = () => { const c = memoire.lire('choix', null); return c === 'oui' || c === 'non' ? c : null; };
const retenir = (cle, pseudo) => { memoire.ecrire('joueur', { cle, pseudo }); if (pseudo) memoire.ecrire('choix', 'oui'); };
const oublierReponses = () => { memoire.ecrire('reperes', {}); memoire.ecrire('reponses', {}); };
function repartir(c) { memoire.ecrire('joueur', {}); memoire.ecrire('choix', c); memoire.ecrire('suivis', []); viderAttente(); oublierReponses(); }
/** La clé d'un essai sans réponse est gardée : le serveur a peut-être créé ce pseudo. */
export function refuserPseudo() { const { cle } = lireJoueur(); repartir('non'); if (cle) retenir(cle, null); }
/** Crée le joueur ou change son pseudo. La clé est gardée avant l'appel : si la réponse se perd, le prochain essai retrouve le même joueur. */
export async function nommer(pseudo) {
  let { cle, pseudo: ancien } = lireJoueur(); if (!cle) { cle = Array.from(crypto.getRandomValues(new Uint8Array(20)), o => LETTRES[o % 32]).join(''); retenir(cle, null); }
  const r = await appeler('mutation', 'joueurs:nommer', { cle, pseudo }); retenir(cle, r.pseudo); if (ancien !== r.pseudo) oublierReponses(); return r.pseudo;
}
/** Reprend un pseudo avec son code. Les vols qui attendaient sous un autre pseudo ne le suivent pas. */
export async function recuperer(texte) {
  const cle = texte.toUpperCase().replace(/[^0-9A-Z]/g, '').replaceAll('O', '0').replace(/[IL]/g, '1'); if (!CLE.test(cle)) throw new Refus('cle-invalide');
  const j = await appeler('query', 'joueurs:moi', { cle }); if (!j) throw new Refus('inconnu'); const avant = identite(); if (avant && avant.cle !== cle) repartir(null); oublierReponses(); retenir(cle, j.pseudo); return j.pseudo;
}
export async function effacer() { const j = identite(); if (j) await appeler('mutation', 'joueurs:effacer', { cle: j.cle }).catch(e => { if (e.code !== 'inconnu') throw e; }); repartir(null); }
/** Au démarrage : le pseudo a pu être changé ou effacé depuis un autre téléphone. */
export async function relireIdentite() { const j = identite(); if (!j) return; const r = await appeler('query', 'joueurs:moi', { cle: j.cle }).catch(() => undefined); if (r === undefined || identite()?.cle !== j.cle) return; if (!r) repartir(null); else if (r.pseudo !== j.pseudo) { retenir(j.cle, r.pseudo); oublierReponses(); } }

// ---- envois. Suivi : { id, vol, etat: 'verification' | 'accepte' | 'refuse', motif } ; id : celui du téléphone, vol : celui du serveur
const PERDUS = ['copie', 'invalide', 'lourd', 'version'], ATTENDRE = [2, 5, 10, 30];
export const suivis = () => { const l = memoire.lire('suivis', []); return Array.isArray(l) ? l.filter(s => typeof s?.id === 'string') : []; };
const suivreAussi = s => memoire.ecrire('suivis', [...suivis().filter(q => q.id !== s.id), s].slice(-20));
let enCours = null;
/** Dépose les vols en attente, un par un, tant que libre() est vrai : jamais pendant un vol. */
export function envoyer(libre = () => true) { return enCours ??= vider(libre).finally(() => { enCours = null; }); }
async function vider(libre) {
  const moi = identite(), vus = new Set(); if (!moi) return suivis(); const mien = () => identite()?.cle === moi.cle;
  await relireSuivis(suivis().filter(s => s.vol && s.etat === 'verification').map(s => s.vol));
  for (let v; mien() && libre() && (v = attente().find(q => !vus.has(q.id)));) {
    vus.add(v.id); const { id, ...vol } = v;
    try { const r = await appeler('mutation', 'vols:deposer', { cle: moi.cle, ...vol }); if (mien()) { suivreAussi({ id, vol: r.vol, etat: r.etat, motif: null }); oublier(id); } }
    catch (e) { if (!mien()) break; if (PERDUS.includes(e.code)) { suivreAussi({ id, vol: null, etat: 'refuse', motif: e.code }); oublier(id); } else if (e.code === 'inconnu') repartir(null); else if (e.code !== 'erreur') break; }
  }
  return suivis();
}
async function relireSuivis(vols) {
  const moi = identite(); if (!moi || !vols.length) return; const l = await appeler('query', 'vols:etats', { cle: moi.cle, vols }).catch(() => null); if (identite()?.cle !== moi.cle || !Array.isArray(l)) return;
  const connus = new Set(l.map(q => q.vol)); if (vols.some(v => !connus.has(v))) memoire.ecrire('suivis', suivis().filter(s => !vols.includes(s.vol) || connus.has(s.vol))); // effacé là-bas
  for (const { vol, etat, motif } of l) { const s = suivis().find(q => q.vol === vol); if (s && s.etat !== etat) suivreAussi({ ...s, etat, motif }); }
}
/** Attend le résultat de la vérification, une minute au plus ; sinon, le prochain envoi le relira. */
export async function suivre(vol, libre = () => true) { const lire = () => suivis().find(s => s.vol === vol); for (const s of ATTENDRE) { await new Promise(r => setTimeout(r, s * 1000)); if (!libre()) break; await relireSuivis([vol]); if (lire()?.etat !== 'verification') break; } return lire(); }

// ---- classements et fanions
/** moi : ma ligne, null si je n'y suis pas ; ancien : dernière réponse gardée, faute de réseau. */
export async function classement({ periode, mode, couple }) {
  const cle = `${periode} ${mode} ${couple}`, garde = () => objet(memoire.lire('reponses', {}));
  try {
    const j = identite(), lignes = await appeler('query', 'classements:liste', { periode, mode, couple }), moi = j ? lignes.find(l => l.pseudo === j.pseudo) ?? await appeler('query', 'classements:monRang', { cle: j.cle, periode, mode, couple }) : null, r = { lignes, moi, date: Date.now() };
    const { [cle]: _, ...reste } = garde(); memoire.ecrire('reponses', Object.fromEntries([...Object.entries(reste), [cle, r]].slice(-20))); return { ...r, ancien: false };
  } catch (e) { const r = garde()[cle]; if (Array.isArray(r?.lignes)) return { ...r, ancien: true }; throw e; }
}
export const flatteur = vol => appeler('query', 'classements:flatteur', { cle: identite()?.cle ?? '', vol });
/** Les derniers records reçus, pour les fanions : { sorte, pseudo, metres, toutes }. Sans réseau. */
export function reperes(mode, couple) { const l = objet(memoire.lire('reperes', {}))[`${mode} ${couple}`]?.l; return Array.isArray(l) ? l : []; }
export async function rafraichirReperes(mode, couple) {
  const cle = `${mode} ${couple}`, lu = () => objet(memoire.lire('reperes', {})), age = Date.now() - (lu()[cle]?.quand ?? 0), j = identite(); if (age >= 0 && age < DIX_MINUTES) return;
  try {
    const [p, m] = await Promise.all([appeler('query', 'fanions:publics', { mode, couple }), j ? appeler('query', 'fanions:prives', { cle: j.cle, mode, couple }) : {}]); if (identite()?.cle !== j?.cle) return;
    const l = [['tous', p.couple, false], ['tous', p.toutes, true], ['club', m.club, false], ['club', m.clubToutes, true], ['moi', m.moi, false], ['moi', m.moiToutes, true]].filter(q => q[1]).map(([sorte, t, toutes]) => ({ sorte, pseudo: t.pseudo, metres: t.metres, toutes })); memoire.ecrire('reperes', { ...lu(), [cle]: { quand: Date.now(), l } });
  } catch { /* on garde les derniers reçus */ }
}
