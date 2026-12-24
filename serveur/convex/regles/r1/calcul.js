// Calculs identiques sur tous les navigateurs : Math.sin et ses voisins peuvent différer sur la dernière décimale.
const DPI = .6366197723675814, P1 = 1.5707963267341256, P2 = 6.077100506506192e-11, LN2H = .6931471803691238, LN2B = 1.9082149292705877e-10;
const sinus = r => { const z = r * r; return r + r * z * (-1 / 6 + z * (1 / 120 + z * (-1 / 5040 + z * (1 / 362880 + z * (-1 / 39916800 + z / 6227020800))))); };
const cosinus = r => { const z = r * r; return 1 + z * (-1 / 2 + z * (1 / 24 + z * (-1 / 720 + z * (1 / 40320 + z * (-1 / 3628800 + z * (1 / 479001600 - z / 87178291200)))))); };
const quart = (x, d) => { const n = Math.floor(x * DPI + .5), r = x - n * P1 - n * P2, q = (((n + d) % 4) + 4) % 4; return q === 0 ? sinus(r) : q === 1 ? cosinus(r) : q === 2 ? -sinus(r) : -cosinus(r); };
export const sin = x => quart(x, 0), cos = x => quart(x, 1);
export function exp(x) { if (x < -700) return 0; const n = Math.floor(x / .6931471805599453 + .5), r = x - n * LN2H - n * LN2B; let s = 1; for (let k = 13; k > 0; k--) s = 1 + s * r / k; return s * puissance(n < 0 ? .5 : 2, n < 0 ? -n : n); }
export const hypot = (a, b) => Math.sqrt(a * a + b * b);
export function puissance(b, n) { let p = 1; for (let i = 0; i < n; i++) p *= b; return p; }
