// Sons fabriqués à la volée : vario, vent dans les suspentes, plumes, tonnerre. Aucun fichier audio.
import { clamp } from './outils.js';
let ac = null, osc, vario, vent, filtre, prochain = 0, coupe = false, vibre = true;
export const regler = (son, vib) => { coupe = !son; vibre = vib; if (coupe) taire(); };
/** À appeler depuis un geste : les navigateurs refusent le son avant. */
export function ouvrir() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); osc = ac.createOscillator(); vario = ac.createGain(); osc.type = 'triangle'; vario.gain.value = 0; osc.connect(vario).connect(ac.destination); osc.start();
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; filtre = ac.createBiquadFilter(); filtre.type = 'bandpass'; filtre.frequency.value = 400; filtre.Q.value = .7; vent = ac.createGain(); vent.gain.value = 0; s.connect(filtre).connect(vent).connect(ac.destination); s.start();
  } catch { ac = null; }
}
export function taire() { if (!ac) return; const n = ac.currentTime; vario.gain.cancelScheduledValues(n); vario.gain.setValueAtTime(0, n); vent.gain.setTargetAtTime(0, n, .1); }
export function voler(v) {
  if (!ac || coupe) return; const n = ac.currentTime; if (n < prochain) return; vent.gain.setTargetAtTime(clamp((v.v - 20) / 900, 0, .09), n, .2); filtre.frequency.setTargetAtTime(250 + v.v * 6, n, .2);
  const m = -v.vs / 8; if (m > .15) { const d = clamp(.42 - m * .07, .1, .42); osc.frequency.setValueAtTime(520 + Math.min(m, 9) * 110, n); vario.gain.setValueAtTime(.08, n); vario.gain.setValueAtTime(0, n + d * .5); prochain = n + d; }
  else if (m < -3.4) { osc.frequency.setValueAtTime(210, n); vario.gain.setValueAtTime(.05, n); vario.gain.setValueAtTime(0, n + .25); prochain = n + .45; } else prochain = n + .1;
}
export function note(fs, duree = .16, vol = .1, type = 'sine') { if (!ac || coupe) return; fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + i * .07; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + duree); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + duree); }); }
export function tonnerre(p) { if (!ac || coupe) return; const b = ac.createBuffer(1, ac.sampleRate * 1.8, ac.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .985 + (Math.random() * 2 - 1) * .12; d[i] = q * Math.exp(-i / d.length * 4) * (1 + .6 * Math.sin(i / 2600)); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = clamp(.15 + p * .6, .12, .7); s.connect(g).connect(ac.destination); s.start(ac.currentTime + .15); }
let finVibre = 0;
/** Un nouvel appel coupe la vibration en cours : une courte ne remplace donc jamais une plus longue. En dessous de 30 ms, beaucoup de moteurs ne se sentent pas. */
export function vibrer(n) {
  if (!vibre || !navigator.vibrate || navigator.userActivation?.hasBeenActive === false) return false;
  const t = performance.now(), fin = t + [n].flat().reduce((a, b) => a + b, 0); if (fin < finVibre) return true;
  try { const ok = navigator.vibrate(n); if (ok) finVibre = fin; return ok; } catch { return false; } // sans vibreur
}
