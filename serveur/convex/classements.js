// Lecture des classements. Les lignes sont déjà rangées par l'index par_rang : aucun calcul, et une réponse commune à tous, donc gardée en cache.
import { v } from 'convex/values'; import { query } from './_generated/server.js'; import { chercherJoueur, refuser } from './commun.js'; import { mode, detail } from './schema.js';
const PREMIERS = 100, RANG_MAXI = 1000, FLATTEUR = 20, QUAND = { t: 'toujours', s: 'semaine', j: 'jour' }, ORDRE = ['toujours', 'semaine', 'jour'];
const PERIODES = ['toujours']; // celles que le panneau de fin annonce. Jour et semaine restent enregistrés, mais masqués : les remettre ici et dans index.html (quand-scores)
const mesureDe = m => m === 'arcade' ? 'points' : 'distance', filtre = { periode: v.string(), mode, couple: v.string() };
const ligne = { pseudo: v.string(), couple: v.string(), points: v.number(), metres: v.number(), detail: v.optional(detail) }, montrer = (l, rang) => ({ rang, pseudo: l.pseudo, couple: l.aile, points: l.points, metres: l.metres, detail: l.detail });
/** Du premier au dernier, sans les lignes masquées. */
export const ranger = (ctx, { periode, mode, couple }, mesure = mesureDe(mode)) => ctx.db.query('meilleurs').withIndex('par_rang', q => q.eq('periode', periode).eq('mode', mode).eq('couple', couple).eq('mesure', mesure).eq('masque', false)).order('desc');
export const maLigne = (ctx, joueur, { periode, mode, couple }, mesure = mesureDe(mode)) => ctx.db.query('meilleurs').withIndex('par_joueur', q => q.eq('joueur', joueur).eq('periode', periode).eq('mode', mode).eq('couple', couple).eq('mesure', mesure)).unique();
const lisible = p => { if (!/^(?:toujours|[js]:\d{4}-\d{2}-\d{2})$/.test(p)) refuser('invalide'); }; // le jour vient du téléphone : une requête qui lit l'heure serait mal gardée en cache

export const liste = query({ args: filtre, returns: v.array(v.object({ rang: v.number(), ...ligne })), handler: async (ctx, a) => { lisible(a.periode); return (await ranger(ctx, a).take(PREMIERS)).map((l, i) => montrer(l, i + 1)); } });

/** Lit jusqu'à 1 000 lignes : le jeu ne l'appelle que si le joueur n'est pas dans les 100 premiers. rang : null au-delà. */
export const monRang = query({
  args: { cle: v.string(), ...filtre }, returns: v.union(v.null(), v.object({ rang: v.union(v.number(), v.null()), ...ligne })),
  handler: async (ctx, { cle, ...a }) => { lisible(a.periode); const j = await chercherJoueur(ctx, cle), l = j && await maLigne(ctx, j._id, a); if (!l) return null; const i = l.masque ? -1 : (await ranger(ctx, a).take(RANG_MAXI)).findIndex(q => q._id === l._id); return montrer(l, i < 0 ? null : i + 1); },
});

/** La meilleure place prise par ce vol : une seule, pour le panneau de fin. */
export const flatteur = query({
  args: { cle: v.string(), vol: v.string() }, returns: v.union(v.null(), v.object({ rang: v.number(), qui: v.union(v.literal('tous'), v.literal('club')), nom: v.union(v.string(), v.null()), quand: v.string(), toutes: v.boolean() })),
  handler: async (ctx, { cle, vol }) => {
    const j = await chercherJoueur(ctx, cle), id = ctx.db.normalizeId('vols', vol), l = []; if (!j || !id) return null;
    for (const q of await ctx.db.query('meilleurs').withIndex('par_vol', i => i.eq('vol', id)).take(20)) {
      if (q.joueur !== j._id || q.mesure !== mesureDe(q.mode) || !PERIODES.includes(QUAND[q.periode[0]])) continue; const i = (await ranger(ctx, q).take(FLATTEUR)).findIndex(r => r._id === q._id);
      if (i >= 0) l.push({ rang: i + 1, qui: 'tous', nom: null, quand: QUAND[q.periode[0]], toutes: q.couple === '*' });
    }
    return l.sort((a, b) => a.rang - b.rang || ORDRE.indexOf(a.quand) - ORDRE.indexOf(b.quand) || a.toutes - b.toutes)[0] ?? null;
  },
});
