// Le gabarit : la place du pilote et des bonus à l'écran, partagée par le dessin (scene.js) et le ramassage (vol.js).
import { lerp, clamp } from './outils.js';
import { cos, hypot } from './calcul.js';

/** S : unité de dessin du pilote ; pied : hauteur du bassin au-dessus du point de vol. En pixels, pour un zoom donné. */
export function pilote(z, deb) { const h = clamp((1.9 - z) / 1.38, 0, 1), S = lerp(15.5, 10.8, h); return { h, S, pied: lerp(1.25, 2.02, deb) * S }; }
/** Recul de la caméra selon la hauteur de vol. Il compte dans la simulation : de loin, le pilote dessiné occupe plus de place et ramasse plus large. */
export const zoomVers = (z, haut, dt, maxi = 1.9) => z + (clamp(150 / Math.max(haut, 1), .52, maxi) - z) * Math.min(1, dt * 1.7);
export const echellePlume = z => .42 * z + .42, echelleBallon = z => .5 * z + .5;

const RP = 12, RL = 19, RH = 25, CORPS = .55, MARGE = 6; // plume, ballon (largeur, hauteur), demi-épaisseur du corps en S, marge en pixels
const ecart = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return hypot(x - ax - k * dx, y - ay - k * dy); };

/** Le pilote dessiné touche-t-il l'objet placé à (dx, dh) du point de vol ? Buste avec la tête, puis jambes. */
export function touche(v, dx, dh, ballon) {
  const z = v.zoom, { S, pied } = pilote(z, v.deb), e = ballon ? echelleBallon(z) : echellePlume(z), rx = (ballon ? RL : RP) * e, ry = (ballon ? RH : RP) * e;
  const sens = cos(v.th), x = dx * z / S, y = (pied - dh * z) / S, k = rx / ry, r = CORPS + (rx + MARGE) / S; // en S, y vers le bas ; l'ovale du ballon est ramené à un cercle
  const d = Math.min(ecart(x, y * k, -.1 * sens, -1.45 * k, -.3 * sens, .2 * k), ecart(x, y * k, -.3 * sens, .2 * k, lerp(1.3, .2, v.deb) * sens, lerp(.75, 1.55, v.deb) * k));
  return d < r;
}
