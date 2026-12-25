export const TAU = Math.PI * 2, PI = Math.PI;
export const lerp = (a, b, t) => a + (b - a) * t;
export const mod = (a, b) => ((a % b) + b) % b;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Passage progressif de 0 à 1 quand x va de a à b. */
export const st01 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Hasard reproductible : même graine, même suite. */
export const hasard = graine => { let s = (graine * 7919 + 13) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const PREF = 'saute-nuage.';
export const memoire = {
  lire(cle, defaut) { try { const v = localStorage.getItem(PREF + cle); return v == null ? defaut : JSON.parse(v); } catch { return defaut; } },
  ecrire(cle, v) { try { localStorage.setItem(PREF + cle, JSON.stringify(v)); } catch { /* stockage indisponible : on joue sans mémoire */ } },
};
