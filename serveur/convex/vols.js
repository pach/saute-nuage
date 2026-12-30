// Le dépôt des vols : réponse immédiate, vérification ensuite. Seul le résultat calculé par le serveur entre dans les classements.
import { v } from 'convex/values'; import { internal } from './_generated/api.js'; import { internalMutation, internalQuery, mutation, query } from './_generated/server.js';
import { joueurDe, chercherJoueur, refuser, sha256 } from './commun.js'; import { VERSIONS, ACTUELLE } from './regles/index.js'; import { mode, etat, detail } from './schema.js'; import { periodeDe } from './dates.js';
const HEURE = 36e5, ENVOIS = 30, POIDS = 204800, GESTES = /^(?:[0-9a-z]{0,5}[A-K])*$/;

/** metres : 0 si la distance n'est pas acquise ; points : 0 en balade. */
export const deposer = mutation({
  args: { cle: v.string(), regles: v.number(), mode, couple: v.string(), graine: v.number(), gestes: v.string(), faitLe: v.number(), points: v.number(), metres: v.number() }, returns: v.object({ vol: v.id('vols'), etat }),
  handler: async (ctx, { cle, gestes, points, metres, ...a }) => {
    const { _id: joueur } = await joueurDe(ctx, cle), regles = VERSIONS[a.regles], recu = Date.now();
    if (!regles) refuser(a.regles > ACTUELLE ? 'serveur-ancien' : 'version'); if (gestes.length > POIDS) refuser('lourd');
    if (!regles.COUPLES.includes(a.couple) || !Number.isInteger(a.graine) || a.graine < 1 || a.graine > 9999 || ![a.faitLe, points, metres].every(Number.isFinite) || !GESTES.test(gestes)) refuser('invalide');
    const empreinte = await sha256([a.regles, a.mode, a.couple, a.graine, gestes].join('|')), deja = await ctx.db.query('vols').withIndex('par_empreinte', q => q.eq('empreinte', empreinte)).first();
    if (deja) return deja.joueur === joueur ? { vol: deja._id, etat: deja.etat } : refuser('copie'); // réponse perdue : le téléphone renvoie le même vol
    if ((await ctx.db.query('vols').withIndex('par_joueur', q => q.eq('joueur', joueur).gt('recu', recu - HEURE)).take(ENVOIS)).length === ENVOIS) refuser('trop');
    const vol = await ctx.db.insert('vols', { ...a, faitLe: Math.min(a.faitLe, recu), joueur, empreinte, recu, declare: { points, metres }, etat: 'verification', essais: 1 });
    await ctx.db.insert('gestes', { vol, texte: gestes, garde: false }); await ctx.scheduler.runAfter(0, internal.verification.verifier, { vol }); return { vol, etat: 'verification' };
  },
});

/** Où en sont mes vols ; ceux des autres et les identifiants inconnus sont ignorés. */
export const etats = query({
  args: { cle: v.string(), vols: v.array(v.string()) }, returns: v.array(v.object({ vol: v.id('vols'), etat, motif: v.union(v.string(), v.null()), points: v.number(), metres: v.number() })),
  handler: async (ctx, { cle, vols }) => {
    const j = await chercherJoueur(ctx, cle), l = []; if (!j) return l;
    for (const id of vols.slice(0, 50)) { const k = ctx.db.normalizeId('vols', id), q = k && await ctx.db.get(k); if (q?.joueur === j._id) l.push({ vol: q._id, etat: q.etat, motif: q.motif ?? null, points: q.points ?? 0, metres: q.metres ?? 0 }); } return l;
  },
});

const REJEU = { regles: v.number(), mode, couple: v.string(), graine: v.number(), gestes: v.string(), declare: v.object({ points: v.number(), metres: v.number() }) };
/** De quoi refaire ce vol ; null si ses gestes sont partis au ménage. */
const pourRejeu = async (ctx, q) => { const g = await ctx.db.query('gestes').withIndex('par_vol', i => i.eq('vol', q._id)).unique(); return g ? { regles: q.regles, mode: q.mode, couple: q.couple, graine: q.graine, gestes: g.texte, declare: q.declare } : null; };
export const aVerifier = internalQuery({
  args: { vol: v.id('vols') }, returns: v.union(v.null(), v.object(REJEU)),
  handler: async (ctx, { vol }) => { const q = await ctx.db.get(vol); return q?.etat === 'verification' ? pourRejeu(ctx, q) : null; },
});

/** Ce vol tient-il encore une ligne de tous les temps ? Ses gestes sont alors gardés. */
export const porteRecord = async (ctx, vol) => (await ctx.db.query('meilleurs').withIndex('par_vol', q => q.eq('vol', vol)).take(20)).some(l => l.periode === 'toujours');
/** Les classements où ce vol peut entrer : [quand, mesure]. */
const LIGNES = { arcade: [['jour', 'points'], ['semaine', 'points'], ['toujours', 'points'], ['toujours', 'distance']], balade: [['jour', 'distance'], ['semaine', 'distance'], ['toujours', 'distance']] };
/** Range le résultat du serveur. Sans effet si le vol est déjà conclu ou le joueur effacé. */
export const conclure = internalMutation({
  args: { vol: v.id('vols'), motif: v.optional(v.string()), points: v.number(), metres: v.number(), trace: v.optional(v.string()), detail: v.optional(detail) }, returns: v.null(),
  handler: async (ctx, { vol, motif, points, metres, trace, detail }) => {
    const q = await ctx.db.get(vol), j = q && await ctx.db.get(q.joueur); if (q?.etat !== 'verification' || !j) return null;
    if (!motif && trace && (await ctx.db.query('vols').withIndex('par_trace', i => i.eq('trace', trace)).take(2)).some(o => o._id !== vol)) motif = 'copie'; // même vol, gestes écrits autrement
    if (motif) { await ctx.db.patch(vol, { etat: 'refuse', motif }); return null; } await ctx.db.patch(vol, { etat: 'accepte', points, metres, trace });
    const battus = new Set(); for (const [quand, mesure] of LIGNES[q.mode]) {
      const valeur = mesure === 'points' ? points : metres, periode = periodeDe(quand, q.faitLe); if (!valeur || (quand !== 'toujours' && q.recu - q.faitLe > 48 * HEURE)) continue;
      for (const couple of [q.couple, '*']) {
        const l = await ctx.db.query('meilleurs').withIndex('par_joueur', i => i.eq('joueur', j._id).eq('periode', periode).eq('mode', q.mode).eq('couple', couple).eq('mesure', mesure)).unique();
        if (l && l.valeur >= valeur && !(l.masque && !j.masque)) continue; const n = { joueur: j._id, pseudo: j.pseudo, periode, mode: q.mode, couple, mesure, valeur, anti: -q.recu, points, metres, aile: q.couple, vol, regles: q.regles, masque: j.masque, detail };
        if (l) { await ctx.db.replace(l._id, n); if (quand === 'toujours') battus.add(l.vol); } else await ctx.db.insert('meilleurs', n);
      }
    }
    for (const vieux of battus) if (!await porteRecord(ctx, vieux)) { const g = await ctx.db.query('gestes').withIndex('par_vol', i => i.eq('vol', vieux)).unique(); if (g?.garde) await ctx.db.patch(g._id, { garde: false }); }
    return null;
  },
});

// ---- reprise : les lignes d'avant le compte des points
export const sansDetail = internalQuery({
  args: { suite: v.union(v.string(), v.null()) }, returns: v.object({ vols: v.array(v.id('vols')), suite: v.string(), fini: v.boolean() }),
  handler: async (ctx, { suite }) => { const p = await ctx.db.query('meilleurs').paginate({ cursor: suite, numItems: 200 }); return { vols: [...new Set(p.page.filter(l => l.mode === 'arcade' && !l.detail).map(l => l.vol))], suite: p.continueCursor, fini: p.isDone }; },
});
export const aReprendre = internalQuery({
  args: { vol: v.id('vols') }, returns: v.union(v.null(), v.object(REJEU)),
  handler: async (ctx, { vol }) => { const q = await ctx.db.get(vol); return q?.etat === 'accepte' && VERSIONS[q.regles] ? pourRejeu(ctx, q) : null; },
});
export const completer = internalMutation({
  args: { vol: v.id('vols'), detail }, returns: v.null(),
  handler: async (ctx, { vol, detail }) => { for (const l of await ctx.db.query('meilleurs').withIndex('par_vol', q => q.eq('vol', vol)).take(20)) await ctx.db.patch(l._id, { detail }); return null; },
});
