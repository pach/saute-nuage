// Ce que toutes les fonctions partagent : refus, empreinte, reconnaissance du joueur.
import { ConvexError } from 'convex/values';
/** Refus attendu : le jeu lit code et choisit sa phrase. */
export function refuser(code) { throw new ConvexError({ code }); }
export async function sha256(texte) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte)))].map(o => o.toString(16).padStart(2, '0')).join(''); }
/** 20 caractères sans I, L, O ni U : 100 bits de hasard, tirés par le téléphone. */
export const CLE = /^[0-9A-HJKMNP-TV-Z]{20}$/;
/** Le joueur de cette clé, ou null. */
export async function chercherJoueur(ctx, cle) { if (!CLE.test(cle)) return null; const empreinte = await sha256(cle); return await ctx.db.query('joueurs').withIndex('par_empreinte', q => q.eq('empreinte', empreinte)).unique(); }
export async function joueurDe(ctx, cle) { return await chercherJoueur(ctx, cle) ?? refuser('inconnu'); }
