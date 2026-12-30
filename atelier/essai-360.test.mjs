// Le 360 : il s'engage hors ascendance, descend vite, et se paie à la sortie. Lancer : node --test atelier/essai-360.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { creerVol } from '../public/jeu/vol.js'; import { reglage } from '../public/jeu/ailes.js';
const ix = JSON.parse(readFileSync(new URL('../public/img/index.json', import.meta.url))), CALME = { th: 0, pente: 0, remous: 0, trouble: 0, agit: 0, source: null };
/** Vol déjà lancé, très haut, dans un air réglable par air. */
function haut({ mode = 'arcade', voile = 'duvet', air = {} } = {}) {
  const dits = [], j = creerVol(ix, mode, 4, (k, d) => dits.push(d ? `${k} ${d}` : k), reglage({ voile, sellette: 'assise' })), a = { ...CALME, ...air };
  for (let i = -1; i < 9; i++) Object.assign(j.monde.troncon(i), { ballons: [], plumes: [] }); j.monde.lireAir = () => ({ ...a });
  Object.assign(j.v, { ph: 'vol', x: 1500, h: 2500, v: 60, vs: 9, vsb: 9, deb: 0, tl: 10, gonf: 1 }); return { j, v: j.v, dits, air: a };
}
const s = (j, n, f = () => {}) => { for (let i = 0; i < n * 60; i++) { j.avancer(); f(j.v); } };
const engager = (o, n = 9) => { const q = haut(o); q.j.geste(6); s(q.j, n); return q; };
/** Lâche tout, puis met le cran voulu après un délai. Rend le gain de hauteur et l'inclinaison de l'aile. */
const sortir = (q, cran = 0, delai = 0) => { const h = q.v.h; let gain = 0, arriere = 0, avant = 0; const voir = v => { gain = Math.max(gain, v.h - h); arriere = Math.min(arriere, v.tang); avant = Math.max(avant, v.tang); }; q.j.geste(7); s(q.j, delai, voir); q.j.geste(cran); s(q.j, 5 - delai, voir); return { gain, arriere, avant }; };

test('moins d’un tour n’engage rien, trois tours si', () => { const a = engager({}, 2.4); assert.equal(a.v.spi, 0); const b = engager(); assert.ok(b.v.spi > .95); assert.ok(b.dits.includes('engage')); assert.ok(Math.abs(b.v.bank) > .95, 'près de 60°'); });
test('il descend bien plus vite que les oreilles', () => { const o = haut(); o.j.geste(9); s(o.j, 6); assert.ok(engager().v.vs > o.v.vs * 2); });
test('dans une ascendance, on enroule à plat', () => { for (const air of [{ th: 20 }, { pente: 12 }]) { const { v } = engager({ air }); assert.equal(v.spi, 0); assert.ok(Math.abs(v.bank) < .7); } });
for (const mode of ['arcade', 'balade']) for (const dessus of [150, 250]) test(`air réel, ${mode}, Duvet bras hauts, ${dessus} au-dessus du sol : il s’engage, sauf si la pente porte vraiment`, () => {
  let n = 0, ok = 0, rate = 0; for (let g = 1; g <= 15; g++) for (const x of [700, 1300, 2200, 3100]) { const j = creerVol(ix, mode, g * 37, () => {}, reglage({ voile: 'duvet', sellette: 'assise' })), v = j.v; Object.assign(v, { ph: 'vol', x, h: j.monde.sol(x) + dessus, v: 60, vs: 9, vsb: 9, tl: 10, gonf: 1 }); j.geste(6); n++; let porte = 0; for (let i = 0; i < 480 && !v.fin && v.spi < .6; i++) { j.avancer(); if (v.air && v.air.th + v.air.pente > 9) porte++; } if (v.spi >= .6) ok++; else if (porte < 60) rate++; }
  assert.equal(rate, 0, `${rate} ratés sans être porté`); assert.ok(ok >= n * .7, `${ok} sur ${n}`);
});
test('thermique mal centré, un demi-tour dedans, un demi-tour dehors : toujours pas de 360', () => { const q = haut(); q.j.monde.lireAir = () => ({ ...CALME, th: Math.cos(q.v.th) > 0 ? 18 : 0 }); q.j.geste(6); s(q.j, 14); assert.ok(q.v.spi < .1, String(q.v.spi)); });
test('poids des mains : on tourne sans engager', () => { const q = haut(); q.j.geste(1); q.j.geste(6); s(q.j, 12); assert.equal(q.v.spi, 0); });
test('mousquetons l’engage plus vite', () => { const q = haut(); q.j.geste(2); q.j.geste(6); s(q.j, 2.6); assert.ok(q.v.spi > engager({}, 2.6).v.spi + .2); });
test('lâché d’un coup, bras hauts : ressource, abattée, fermeture', () => { const q = engager(), r = sortir(q); assert.ok(r.gain > 25, `gain ${r.gain}`); assert.ok(r.arriere < -.25 && r.avant > .25, JSON.stringify(r)); assert.ok(q.dits.includes('abattee') && q.dits.includes('ferme frontale')); });
for (const cran of [1, 2]) for (const delai of [0, 1.1]) test(`abattée tenue au cran ${cran}, freiné après ${delai} s`, () => { const q = engager(); sortir(q, cran, delai); assert.ok(q.dits.includes('abattee')); assert.ok(!q.dits.includes('ferme frontale')); assert.ok(!q.v.dec); });
test('sous les fesses trop longtemps : elle décroche', () => { const q = engager(); q.j.geste(7); q.j.geste(3); s(q.j, 1.2); assert.ok(q.dits.includes('decroche')); });
test('freiner avant de lâcher : ni abattée ni fermeture, pour un tour de plus', () => { const q = engager(), th = q.v.th; q.j.geste(1); s(q.j, 2.6); const tours = Math.abs(q.v.th - th) / 2 / Math.PI; assert.ok(tours > .6 && tours < 1.6, `${tours} tours`); q.j.geste(0); const r = sortir(q); assert.ok(!q.dits.includes('abattee')); assert.ok(r.gain < 8, `gain ${r.gain}`); });
test('peu engagé : l’abattée ne ferme pas l’aile', () => { const q = haut(); q.j.geste(6); while (q.v.spi < .35) q.j.avancer(); sortir(q); assert.ok(q.dits.includes('abattee')); assert.ok(!q.dits.includes('ferme frontale')); });
test('promenade : même mouvement, même frontale', () => { const q = engager({ mode: 'balade' }), r = sortir(q); assert.ok(r.gain > 25 && r.avant > .25); assert.ok(q.dits.includes('ferme frontale')); const d = engager({ mode: 'balade' }); sortir(d, 1, 1.1); assert.ok(!d.dits.includes('ferme frontale')); });
test('une aile à forte ressource remonte plus', () => { assert.ok(sortir(engager({ voile: 'fusee' })).gain > sortir(engager()).gain * 1.2); });
test('décrochage en plein 360 : plus rien à payer ensuite', () => { const q = engager(); q.j.geste(3); s(q.j, 1.5); assert.ok(q.v.dec); assert.equal(q.v.spi, 0); q.j.geste(7); q.j.geste(1); s(q.j, 4); assert.ok(!q.dits.includes('abattee')); });
test('un thermique le désengage doucement', () => { const q = engager(); q.air.th = 20; s(q.j, .5); assert.ok(q.v.spi > .5); s(q.j, 3); assert.equal(q.v.spi, 0); });
test('rappuyer pendant la sortie n’évite pas l’abattée', () => { const q = engager(); q.j.geste(7); s(q.j, .3); q.j.geste(6); s(q.j, 2.5); assert.ok(q.dits.includes('ferme frontale')); });
test('oreilles faites : pas de 360', () => { const q = haut(); q.j.geste(9); q.j.geste(6); s(q.j, 12); assert.equal(q.v.spi, 0); });
test('oreilles faites : aucun message ne demande de freiner', () => {
  const q = engager(); q.j.geste(7); q.j.geste(9); let n = 0; while (q.j.cmd.oreilles && n++ < 300) { q.j.avancer(); if (q.j.cmd.oreilles) assert.doesNotMatch(q.v.msg, /frein|mains|Mousquetons/i); }
  assert.ok(q.dits.includes('ferme frontale'), 'bras hauts, l’abattée n’est pas retenue'); q.j.geste(1); assert.equal(q.j.cmd.frein, 1);
  const bas = haut(); bas.v.h = bas.j.monde.sol(bas.v.x) + 50; bas.j.geste(9); s(bas.j, .1); assert.match(bas.v.msg, /oreilles/);
});
test('secours et treuil repartent de zéro', () => {
  const q = engager(); q.v.secours = 1; q.v.h = q.j.monde.sol(q.v.x) + 1; s(q.j, .1); assert.ok(q.dits.some(d => d.startsWith('secours'))); assert.ok(q.v.spi < .05); assert.equal(q.v.sort360, null);
  const t = engager({ mode: 'balade' }); t.v.h = t.j.monde.sol(t.v.x) - 1; s(t.j, .1); assert.ok(t.v.fin); t.j.treuiller(); assert.equal(t.v.spi, 0); assert.equal(t.v.sort360, null);
});
/** Sort d'un 360 bras hauts, jusqu'à la fermeture frontale. */
const frontale = () => { const q = engager(); q.j.geste(7); for (let i = 0; i < 300 && !(q.v.ferme > 0); i++) q.j.avancer(); assert.ok(q.v.front && q.v.ferme > 0); return q; };
test('frontale : chute rapide, tout droit', () => { const q = frontale(), th = q.v.th; q.j.geste(6); s(q.j, 1); assert.ok(q.v.vs > 60, `chute ${q.v.vs}`); assert.ok(Math.abs(q.v.th - th) < .5); });
for (const cran of [1, 2]) test(`frontale : frein (cran ${cran}), puis bras hauts, elle se rouvre`, () => { const q = frontale(); s(q.j, .2); assert.match(q.v.msg, /freine/); q.j.geste(cran); s(q.j, .5); assert.match(q.v.msg, /bras hauts/); assert.ok(q.v.ferme > 0); q.j.geste(0); s(q.j, .5); assert.ok(q.v.ferme <= 0); s(q.j, 2); assert.ok(q.v.vs < 25 && !q.v.dec); });
test('frontale : sans freiner, elle reste fermée', () => { const q = frontale(); s(q.j, 4); assert.ok(q.v.ferme > 0); });
test('frontale : garder le frein ne suffit pas, il faut relever les mains', () => { const q = frontale(); q.j.geste(1); s(q.j, 3); assert.ok(q.v.ferme > 0); assert.match(q.v.msg, /bras hauts/); });
test('frontale : un frein trop bref ne la rouvre pas', () => { const q = frontale(); q.j.geste(1); s(q.j, .1); q.j.geste(0); s(q.j, 2); assert.ok(q.v.ferme > 0); });
test('frontale puis sous les fesses : décrochage, sans rester fermée', () => { const q = frontale(); q.j.geste(3); s(q.j, 1.2); assert.ok(q.v.dec); assert.ok(q.v.ferme <= 0); });
test('dans les turbulences, la fermeture reste d’un seul côté', () => { const q = haut({ air: { agit: 1, trouble: 1 } }); q.j.geste(8); for (let i = 0; i < 300 && !(q.v.ferme > 0); i++) q.j.avancer(); assert.ok(q.v.ferme > 0 && !q.v.front); });
test('l’abattée laisse peu de temps : frontale entre 0,3 et 0,5 s après son début, en arcade', () => { const q = engager(); q.j.geste(7); let n = 0; for (let i = 0; i < 300 && !(q.v.ferme > 0); i++) { q.j.avancer(); if (q.dits.includes('abattee')) n++; } assert.ok(n / 60 > .3 && n / 60 < .5, `${n / 60} s`); });
test('frontale : le frein rouvre une moitié, elle tombe moins vite ; bras hauts rouvre tout', () => { const q = frontale(); s(q.j, .5); const vs = q.v.vs; assert.equal(q.v.demi, false); q.j.geste(1); s(q.j, 1); assert.equal(q.v.demi, true); assert.ok(q.v.ferme > 0 && q.v.vs < vs * .75, `${vs} puis ${q.v.vs}`); q.j.geste(0); s(q.j, .5); assert.ok(q.v.ferme <= 0); });
test('deux frontales de suite : la seconde repart fermée des deux côtés', () => { const q = frontale(); q.j.geste(1); s(q.j, .5); q.j.geste(0); s(q.j, 2); q.j.geste(6); s(q.j, 9); q.j.geste(7); for (let i = 0; i < 300 && !(q.v.ferme > 0); i++) q.j.avancer(); assert.ok(q.v.front && !q.v.demi); });
for (const mode of ['arcade', 'balade']) {
  test(`${mode} : accélérer à fond dans les turbulences ferme un côté`, () => { const q = haut({ mode, air: { agit: 1 } }); q.j.geste(8); s(q.j, 2.5); assert.ok(q.dits.includes('ferme')); });
  /** Sous le vent d'une crête, dans le vrai air du jeu, au cœur des rouleaux. */
  const sousLeVent = cran => { const dits = [], j = creerVol(ix, mode, 4, (k, d) => dits.push(d ? `${k} ${d}` : k)), m = j.monde, v = j.v; for (let i = 0; i < 60000 && !(m.vent < -.7); i++) m.souffler(1 / 60, 10); const c = m.cretes.find(c => m.type(c.x) === 'crete'), x = c.x - 70; Object.assign(v, { ph: 'vol', x, h: m.sol(x) + 40, v: 50, vs: 7, vsb: 7, deb: 0, tl: 10, gonf: 1, th: Math.PI }); j.geste(cran); s(j, 1.6); return { v, dits }; };
  test(`${mode} : bras hauts dans les rouleaux, une moitié se ferme`, () => { const { v, dits } = sousLeVent(0); assert.ok(dits.includes('ferme rouleaux')); assert.ok(!v.front); });
  test(`${mode} : un peu de frein dans les rouleaux la protège`, () => assert.ok(!sousLeVent(1).dits.some(d => d.startsWith('ferme'))));
}
test('rouleaux : prévenu avant, et les oreilles protègent', () => { const q = haut({ air: { trouble: .8, agit: .8 } }); s(q.j, .4); assert.equal(q.v.ferme, 0); assert.match(q.v.msg, /freine un peu/); const o = haut({ air: { trouble: .8, agit: .8 } }); o.j.geste(9); s(o.j, .3); s(o.j, 3); assert.ok(!o.dits.includes('ferme rouleaux')); });
