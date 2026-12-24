// Pseudos et noms de club : forme normalisée, caractères permis, mots interdits.
/** Ce qui rend deux noms identiques : sans accents, majuscules, ligatures ni espaces en trop. */
export const normaliser = t => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('œ', 'oe').replaceAll('æ', 'ae').replaceAll('ß', 'ss').replaceAll('ø', 'o').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
export const nettoyer = t => t.normalize('NFC').replace(/\s+/g, ' ').trim();
/** interdits : mots séparés par des virgules ; un mot interdit le nom entier ou un mot du nom, *mot l'interdit partout. */
export function verifierNom(texte, min, max, interdits = '') {
  const nom = nettoyer(texte), n = normaliser(nom), colle = n.replace(/[^a-z0-9]/g, ''); if ([...nom].length < min || [...nom].length > max || !/^[\p{Script=Latin}0-9 ._'’-]+$/u.test(nom) || colle.length < 3) return 'invalide';
  const mots = new Set([colle, ...n.split(/[^a-z0-9]+/)]); return interdits.split(',').some(q => { const partout = q.trim().startsWith('*'), m = normaliser(q).replace(/[^a-z0-9]/g, ''); return m && (partout ? colle.includes(m) : mots.has(m)); }) ? 'interdit' : '';
}
