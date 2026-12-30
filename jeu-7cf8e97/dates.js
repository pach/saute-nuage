// Le jour et la semaine des classements, à l'heure de Paris. Partagé avec le serveur, qui n'a pas forcément les fuseaux horaires : l'heure d'été est calculée ici.
const H = 36e5, deux = n => String(n).padStart(2, '0');
const dimanche = (an, mois) => { const d = new Date(Date.UTC(an, mois + 1, 0, 1)); return d.getTime() - d.getUTCDay() * 24 * H; }; // dernier dimanche du mois, 1 h UTC
const ecrire = d => `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`;
/** 'AAAA-MM-JJ' à Paris. */
export function jourParis(ms) { const an = new Date(ms).getUTCFullYear(), ete = ms >= dimanche(an, 2) && ms < dimanche(an, 9); return ecrire(new Date(ms + (ete ? 2 : 1) * H)); }
/** Le lundi de la semaine de ce jour. */
export function lundi(jour) { const d = new Date(jour + 'T00:00:00Z'); return ecrire(new Date(d.getTime() - (d.getUTCDay() + 6) % 7 * 24 * H)); }
/** Le nom d'une période de classement : 'j:' et un jour, 's:' et un lundi, ou 'toujours'. */
export const periodeDe = (quand, ms) => quand === 'jour' ? 'j:' + jourParis(ms) : quand === 'semaine' ? 's:' + lundi(jourParis(ms)) : 'toujours';
