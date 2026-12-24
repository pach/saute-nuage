// Les records de distance, pour planter les fanions du parcours.
import { v } from 'convex/values'; import { query } from './_generated/server.js'; import { chercherJoueur } from './commun.js'; import { ranger, maLigne } from './classements.js'; import { mode } from './schema.js';
const tete = v.union(v.null(), v.object({ pseudo: v.string(), metres: v.number() })), montrer = l => l ? { pseudo: l.pseudo, metres: l.metres } : null, records = (mode, couple) => ({ periode: 'toujours', mode, couple });

export const publics = query({ args: { mode, couple: v.string() }, returns: v.object({ couple: tete, toutes: tete }), handler: async (ctx, { mode, couple }) => ({ couple: montrer(await ranger(ctx, records(mode, couple), 'distance').first()), toutes: montrer(await ranger(ctx, records(mode, '*'), 'distance').first()) }) });
/** club et clubToutes : à l'étape des clubs. */
export const prives = query({
  args: { cle: v.string(), mode, couple: v.string() }, returns: v.object({ moi: tete, moiToutes: tete, club: tete, clubToutes: tete }),
  handler: async (ctx, { cle, mode, couple }) => { const j = await chercherJoueur(ctx, cle), mien = async c => j ? montrer(await maLigne(ctx, j._id, records(mode, c), 'distance')) : null; return { moi: await mien(couple), moiToutes: await mien('*'), club: null, clubToutes: null }; },
});
