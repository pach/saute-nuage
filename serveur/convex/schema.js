import { defineSchema, defineTable } from 'convex/server'; import { v } from 'convex/values';

export const mode = v.union(v.literal('arcade'), v.literal('balade')), etat = v.union(v.literal('verification'), v.literal('accepte'), v.literal('refuse'));

/** Le compte des points d'un vol d'Arcade ; lieu : où l'on s'est écrasé, vide si le vol est posé. */
export const detail = v.object({ km: v.number(), distance: v.number(), pts: v.number(), figures: v.number(), plumes: v.number(), bonus: v.number(), lieu: v.string() });

export default defineSchema({
  // norme : le pseudo sans accents ni majuscules, unique ; empreinte : SHA-256 de la clé secrète, jamais la clé
  joueurs: defineTable({ pseudo: v.string(), norme: v.string(), empreinte: v.string(), masque: v.boolean() })
    .index('par_empreinte', ['empreinte']).index('par_norme', ['norme']),
  // points et metres : ce que le serveur a calculé ; declare : ce que le téléphone annonçait
  vols: defineTable({
    joueur: v.id('joueurs'), regles: v.number(), mode, couple: v.string(), graine: v.number(), empreinte: v.string(), faitLe: v.number(), recu: v.number(),
    declare: v.object({ points: v.number(), metres: v.number() }), etat, motif: v.optional(v.string()), points: v.optional(v.number()), metres: v.optional(v.number()), essais: v.number(), trace: v.optional(v.string()), // trace : le vol refait, une fois accepté
  }).index('par_joueur', ['joueur', 'recu']).index('par_empreinte', ['empreinte']).index('par_etat', ['etat', 'recu']).index('par_trace', ['trace']),
  // à part : jusqu'à 200 Ko, lus seulement pour refaire le vol ; garde : le vol porte un record
  gestes: defineTable({ vol: v.id('vols'), texte: v.string(), garde: v.boolean() })
    .index('par_vol', ['vol']).index('par_garde', ['garde']),
  // une ligne par joueur et par classement : un classement se lit d'un trait. couple '*' : toutes ailes, aile : le vrai couple. anti = -recu : à égalité, le premier arrivé est devant
  meilleurs: defineTable({
    joueur: v.id('joueurs'), pseudo: v.string(), periode: v.string(), mode, couple: v.string(), mesure: v.union(v.literal('points'), v.literal('distance')), valeur: v.number(), anti: v.number(),
    points: v.number(), metres: v.number(), aile: v.string(), vol: v.id('vols'), regles: v.number(), masque: v.boolean(), detail: v.optional(detail),
  }).index('par_rang', ['periode', 'mode', 'couple', 'mesure', 'masque', 'valeur', 'anti']).index('par_joueur', ['joueur', 'periode', 'mode', 'couple', 'mesure']).index('par_vol', ['vol']),
});
