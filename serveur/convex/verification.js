// Refait le vol avec la simulation du jeu. Une action a le temps de le faire : un vol d'une heure demande quelques secondes.
import { v } from 'convex/values'; import { internal } from './_generated/api.js'; import { internalAction } from './_generated/server.js'; import { VERSIONS } from './regles/index.js';
const LIMITE = 3600; // secondes de vol : au-delà, la distance ne compte plus et le vol n'est plus refait

/** Le compte des points, montré quand on touche un score. Même forme que sur le téléphone (scores.js). */
const detailDe = f => ({ km: Math.round(f.km * 1000) / 1000, distance: f.distance, pts: Math.round(f.pts), figures: f.figures, plumes: f.plumes, bonus: f.bonus, lieu: f.lieu });
function juger({ regles, declare, ...vol }) {
  const jeu = VERSIONS[regles].rejouer(vol), { fin, reel } = jeu.v, balade = vol.mode === 'balade', long = !fin && balade && reel >= LIMITE; if (!fin && !long) return { motif: 'inacheve', points: 0, metres: 0 };
  const points = balade ? 0 : fin.total, metres = long || fin.valide ? Math.round((long ? jeu.km() : fin.km) * 1000) : 0;
  const motif = fin?.lieu === 'orage' || (balade && !long && !fin.valide) ? 'perdu' : points !== declare.points || metres !== declare.metres ? 'different' : undefined; return { motif, points, metres, trace: [regles, vol.mode, vol.couple, vol.graine, points, fin ? fin.km : jeu.km(), jeu.n].join('|'), ...(!balade && { detail: detailDe(fin) }) };
}
export const verifier = internalAction({ args: { vol: v.id('vols') }, returns: v.null(), handler: async (ctx, { vol }) => { const q = await ctx.runQuery(internal.vols.aVerifier, { vol }); if (q) await ctx.runMutation(internal.vols.conclure, { vol, ...juger(q) }); return null; } });
/** À lancer une fois, après la mise en ligne du compte des points : refait les vols classés qui n'en ont pas. Sans danger si on la relance. Rend le nombre de vols complétés. */
export const reprendreDetails = internalAction({
  args: {}, returns: v.number(),
  handler: async ctx => {
    let suite = null, fini = false, n = 0; const vus = new Set();
    while (!fini) {
      const p = await ctx.runQuery(internal.vols.sansDetail, { suite }); ({ suite, fini } = p);
      for (const vol of p.vols) { if (vus.has(vol)) continue; vus.add(vol); const q = await ctx.runQuery(internal.vols.aReprendre, { vol }), r = q && juger(q); if (r?.detail && !r.motif) { await ctx.runMutation(internal.vols.completer, { vol, detail: r.detail }); n++; } }
    }
    return n;
  },
});
