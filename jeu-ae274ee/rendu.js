// Affichage : des rectangles d'images envoyés par paquets à la puce graphique (WebGL).
// Si WebGL manque, les mêmes appels passent par le canvas 2D.
const MAX = 1500;
const VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;uniform vec2 e;varying vec2 v;varying vec4 k;void main(){v=u;k=c;gl_Position=vec4(p.x*e.x-1.,1.-p.y*e.y,0.,1.);}';
const FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v)*k;}';

export function creerRendu(ecran, force2d) {
  const gl = force2d ? null : ecran.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  return gl ? webgl(ecran, gl) : canvas2d(ecran);
}

function webgl(ecran, gl) {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ['p', 'u', 'c'].forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = new ArrayBuffer(MAX * 80), f = new Float32Array(buf), u = new Uint32Array(buf), idx = new Uint16Array(MAX * 6);
  for (let i = 0; i < MAX; i++) idx.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const ech = gl.getUniformLocation(pr, 'e'); let n = 0, tex = null, appels = 0;
  const vider = () => { if (!n) return; gl.bindTexture(gl.TEXTURE_2D, tex.id); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.subarray(0, n * 20)); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); n = 0; appels++; };
  // couleur multipliée par l'opacité (images prémultipliées)
  const teinte = (a, c) => { const A = Math.max(0, Math.min(1, a)); return c ? ((A * 255) << 24 | (c[2] * A) << 16 | (c[1] * A) << 8 | (c[0] * A)) >>> 0 : ((A * 255) * 0x1010101) >>> 0; };
  const T = a => { const v = Math.max(0, Math.min(255, Math.round(a * 255))); return (v * 0x1010101) >>> 0; };
  const som = (o, x, y, s, t, c) => { f[o] = x; f[o + 1] = y; f[o + 2] = s; f[o + 3] = t; u[o + 4] = c; };
  return {
    genre: 'WebGL', maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    taille(l, h) { gl.viewport(0, 0, ecran.width, ecran.height); gl.uniform2f(ech, 2 / l, 2 / h); },
    /** w et h : taille d'origine, pour que les coordonnées ne dépendent pas de la réduction des images. */
    texture(img, w = img.width, h = img.height) {
      const id = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, id);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(self.ImageBitmap && img instanceof ImageBitmap));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return { id, w, h };
    },
    liberer(t) { if (t === tex) { n = 0; tex = null; } gl.deleteTexture(t.id); },
    debut() { appels = 0; },
    img(t, sx, sy, sw, sh, x, y, w, h, a = 1, mir = false, coul) {
      if (t !== tex || n >= MAX) { vider(); tex = t; } let o = n++ * 20; const c = coul ? teinte(a, coul) : T(a); let s0 = sx / t.w, s1 = (sx + sw) / t.w; const t0 = sy / t.h, t1 = (sy + sh) / t.h; if (mir) { const q = s0; s0 = s1; s1 = q; }
      som(o, x, y, s0, t0, c); som(o + 5, x + w, y, s1, t0, c); som(o + 10, x + w, y + h, s1, t1, c); som(o + 15, x, y + h, s0, t1, c);
    },
    /** Segment épais de (x0,y0) à (x1,y1), rempli par une image couchée. */
    trait(t, sx, sy, sw, sh, x0, y0, x1, y1, ep, a, coul) {
      if (t !== tex || n >= MAX) { vider(); tex = t; } const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * ep / 2, ny = dx / l * ep / 2, o = n++ * 20, c = teinte(a, coul), s0 = sx / t.w, s1 = (sx + sw) / t.w, t0 = sy / t.h, t1 = (sy + sh) / t.h;
      som(o, x0 - nx, y0 - ny, s0, t0, c); som(o + 5, x1 - nx, y1 - ny, s1, t0, c); som(o + 10, x1 + nx, y1 + ny, s1, t1, c); som(o + 15, x0 + nx, y0 + ny, s0, t1, c);
    },
    /** Image penchée : le haut et le bas n'ont pas le même centre. */
    biais(t, sx, sy, sw, sh, xh, yh, xb, yb, l, a, coul) {
      if (t !== tex || n >= MAX) { vider(); tex = t; } const o = n++ * 20, c = teinte(a, coul), s0 = sx / t.w, s1 = (sx + sw) / t.w, t0 = sy / t.h, t1 = (sy + sh) / t.h;
      som(o, xh - l, yh, s0, t0, c); som(o + 5, xh + l, yh, s1, t0, c); som(o + 10, xb + l, yb, s1, t1, c); som(o + 15, xb - l, yb, s0, t1, c);
    },
    fin() { vider(); return appels; },
  };
}

function canvas2d(ecran) {
  const c = ecran.getContext('2d', { alpha: false }), teintes = new Map(); let k = 1;
  const colorer = (t, sx, sy, sw, sh, coul) => { const cle = [sx, sy, ...coul].join(); let e = teintes.get(cle); if (!e) { e = document.createElement('canvas'); e.width = sw; e.height = sh; const x = e.getContext('2d'); x.drawImage(t.img, sx * t.r, sy * t.r, sw * t.r, sh * t.r, 0, 0, sw, sh); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${coul})`; x.fillRect(0, 0, sw, sh); if (teintes.size > 60) teintes.clear(); teintes.set(cle, e); } return e; };
  return {
    genre: 'Canvas 2D', maxTexture: 4096,
    taille(l) { k = ecran.width / l; },
    texture(img, w = img.width, h = img.height) { return { img, w, h, r: img.width / w }; },
    liberer(t) { t.img.close?.(); },
    debut() { c.setTransform(k, 0, 0, k, 0, 0); },
    img(t, sx, sy, sw, sh, x, y, w, h, a = 1, mir = false, coul) {
      if (a <= 0) return; c.globalAlpha = Math.min(1, a); const s = coul ? colorer(t, sx, sy, sw, sh, coul) : t.img, r = coul ? 1 : t.r, X = coul ? 0 : sx * r, Y = coul ? 0 : sy * r;
      if (mir) { c.save(); c.translate(2 * x + w, 0); c.scale(-1, 1); } c.drawImage(s, X, Y, sw * r, sh * r, x, y, w, h); if (mir) c.restore();
    },
    trait(t, sx, sy, sw, sh, x0, y0, x1, y1, ep, a, coul) { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); const s = coul ? colorer(t, sx, sy, sw, sh, coul) : t.img, r = coul ? 1 : t.r; c.drawImage(s, coul ? 0 : sx * r, coul ? 0 : sy * r, sw * r, sh * r, 0, -ep / 2, Math.hypot(x1 - x0, y1 - y0), ep); c.restore(); },
    biais(t, sx, sy, sw, sh, xh, yh, xb, yb, l, a, coul) { this.img(t, sx, sy, sw, sh, (xh + xb) / 2 - l, yh, l * 2, yb - yh, a, false, coul); },
    fin() { c.globalAlpha = 1; return 0; },
  };
}
