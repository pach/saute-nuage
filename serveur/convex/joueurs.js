// L'identité : un pseudo unique, une clé secrète gardée par le téléphone. Ni e-mail ni mot de passe.
import { v } from 'convex/values'; import { env, mutation, query } from './_generated/server.js';
import { internal } from './_generated/api.js'; import { CLE, chercherJoueur, joueurDe, refuser, sha256 } from './commun.js'; import { nettoyer, normaliser, verifierNom } from './noms.js';

/** Crée le joueur, ou change son pseudo. Le même appel peut être renvoyé sans dommage. */
export const nommer = mutation({
  args: { cle: v.string(), pseudo: v.string() }, returns: v.object({ pseudo: v.string() }),
  handler: async (ctx, { cle, pseudo: demande }) => {
    if (!CLE.test(cle)) refuser('cle-invalide'); if (demande.length > 100) refuser('pseudo-invalide');
    const raison = verifierNom(demande, 3, 16, env.MOTS_INTERDITS); if (raison) refuser('pseudo-' + raison);
    const pseudo = nettoyer(demande), norme = normaliser(demande), joueur = await chercherJoueur(ctx, cle), pris = await ctx.db.query('joueurs').withIndex('par_norme', q => q.eq('norme', norme)).unique();
    if (pris && pris._id !== joueur?._id) refuser('pseudo-pris');
    if (!joueur) await ctx.db.insert('joueurs', { pseudo, norme, empreinte: await sha256(cle), masque: false });
    else if (joueur.pseudo !== pseudo) { await ctx.db.patch(joueur._id, { pseudo, norme }); for await (const l of ctx.db.query('meilleurs').withIndex('par_joueur', q => q.eq('joueur', joueur._id))) await ctx.db.patch(l._id, { pseudo }); }
    return { pseudo };
  },
});
export const moi = query({ args: { cle: v.string() }, returns: v.union(v.null(), v.object({ pseudo: v.string() })), handler: async (ctx, { cle }) => { const j = await chercherJoueur(ctx, cle); return j && { pseudo: j.pseudo }; } });

/** Le pseudo et les classements disparaissent tout de suite ; les vols et leurs gestes, juste après, par lots. */
export const effacer = mutation({
  args: { cle: v.string() }, returns: v.null(),
  handler: async (ctx, { cle }) => { const { _id: joueur } = await joueurDe(ctx, cle); for await (const l of ctx.db.query('meilleurs').withIndex('par_joueur', q => q.eq('joueur', joueur))) await ctx.db.delete(l._id); await ctx.db.delete(joueur); await ctx.scheduler.runAfter(0, internal.menage.suiteEffacement, { joueur }); return null; },
});
