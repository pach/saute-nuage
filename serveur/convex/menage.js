// Le ménage : vieux classements, vieux gestes, vérifications oubliées, suite d'un effacement. Par lots : une mutation lit 16 Mo au plus, et des gestes pèsent jusqu'à 200 Ko.
import { v } from 'convex/values'; import { internal } from './_generated/api.js'; import { internalMutation } from './_generated/server.js'; import { jourParis } from './dates.js'; import { porteRecord } from './vols.js';
const JOUR = 864e5, LOT = 40, LIGNES = 500, ESSAIS = 3, OUBLI = 6e5;

/** Chaque nuit : classements du jour et de la semaine après 35 jours, gestes après 30 jours sauf ceux d'un record. */
export const purger = internalMutation({
  args: {}, returns: v.null(),
  handler: async ctx => {
    const limite = jourParis(Date.now() - 35 * JOUR); let encore = false;
    for (const p of ['j:', 's:']) { const l = await ctx.db.query('meilleurs').withIndex('par_rang', q => q.gte('periode', p).lt('periode', p + limite)).take(LIGNES); for (const q of l) await ctx.db.delete(q._id); encore ||= l.length === LIGNES; }
    const g = await ctx.db.query('gestes').withIndex('par_garde', q => q.eq('garde', false).lt('_creationTime', Date.now() - 30 * JOUR)).take(LOT); encore ||= g.length === LOT;
    for (const q of g) if (await porteRecord(ctx, q.vol)) await ctx.db.patch(q._id, { garde: true }); else await ctx.db.delete(q._id);
    if (encore) await ctx.scheduler.runAfter(0, internal.menage.purger, {}); return null;
  },
});

/** Une action planifiée n'est jamais relancée par Convex : on reprend les vols en vérification depuis plus de dix minutes. */
export const relancer = internalMutation({
  args: {}, returns: v.null(),
  handler: async ctx => { for (const q of await ctx.db.query('vols').withIndex('par_etat', i => i.eq('etat', 'verification').lt('recu', Date.now() - OUBLI)).take(LOT)) if (q.essais >= ESSAIS) await ctx.db.patch(q._id, { etat: 'refuse', motif: 'panne' }); else { await ctx.db.patch(q._id, { essais: q.essais + 1 }); await ctx.scheduler.runAfter(0, internal.verification.verifier, { vol: q._id }); } return null; },
});

export const suiteEffacement = internalMutation({
  args: { joueur: v.id('joueurs') }, returns: v.null(),
  handler: async (ctx, { joueur }) => {
    const l = await ctx.db.query('vols').withIndex('par_joueur', q => q.eq('joueur', joueur)).take(LOT); for (const q of l) { const g = await ctx.db.query('gestes').withIndex('par_vol', i => i.eq('vol', q._id)).unique(); if (g) await ctx.db.delete(g._id); await ctx.db.delete(q._id); }
    if (l.length === LOT) await ctx.scheduler.runAfter(0, internal.menage.suiteEffacement, { joueur }); return null;
  },
});
