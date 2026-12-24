// À lancer depuis le tableau de bord Convex (Functions, puis Run function). masque : true pour cacher, false pour remettre.
import { v } from 'convex/values'; import { internalMutation } from './_generated/server.js'; import { refuser } from './commun.js'; import { normaliser } from './noms.js'; import { maLigne } from './classements.js'; import { mode } from './schema.js';
const trouver = async (ctx, pseudo) => await ctx.db.query('joueurs').withIndex('par_norme', q => q.eq('norme', normaliser(pseudo))).unique() ?? refuser('inconnu');

/** Cache le joueur et tous ses résultats, ceux à venir compris. */
export const masquerJoueur = internalMutation({
  args: { pseudo: v.string(), masque: v.boolean() }, returns: v.null(),
  handler: async (ctx, { pseudo, masque }) => { const j = await trouver(ctx, pseudo); await ctx.db.patch(j._id, { masque }); for await (const l of ctx.db.query('meilleurs').withIndex('par_joueur', q => q.eq('joueur', j._id))) await ctx.db.patch(l._id, { masque }); return null; },
});
/** Cache le vol qui tient cette ligne, dans tous les classements où il figure. Le prochain vol du joueur le remplacera. periode : 'toujours', 'j:2026-12-24' ou 's:2026-12-21' ; couple : 'duvet+assise', ou '*' pour toutes ailes. */
export const masquerScore = internalMutation({
  args: { pseudo: v.string(), periode: v.string(), mode, couple: v.string(), masque: v.boolean() }, returns: v.null(),
  handler: async (ctx, { pseudo, masque, ...a }) => { const j = await trouver(ctx, pseudo), l = await maLigne(ctx, j._id, a) ?? refuser('inconnu'); for (const q of await ctx.db.query('meilleurs').withIndex('par_vol', i => i.eq('vol', l.vol)).take(20)) await ctx.db.patch(q._id, { masque }); return null; },
});
