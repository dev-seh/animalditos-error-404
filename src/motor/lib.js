// Base del motor: papel, tarjetas, tiempo a 12 poses/s. Todo depende solo de t (determinístico).
import * as THREE from 'three';
export { THREE };
export const FPS = 24, POSE = 12, PPU = 260;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const back = (t) => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
export const twos = (t) => Math.floor(t * POSE + 1e-4) / POSE;
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** ruido estable por pose: mismo t, mismo valor */
export const jit = (t, k = 0) => rng(Math.floor(t * POSE + 1e-4) * 131 + k * 977 + 7)() * 2 - 1;
export const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

const NOISE = (() => { // grano + fibras de cartulina, en escala de grises con alfa
  const N = 512, c = mkc(N, N), g = c.getContext('2d'), r = rng(11), im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const v = r(); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v > .5 ? 255 : 0; im.data[i * 4 + 3] = Math.abs(v - .5) * 34; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N, a = r() * 6.28, l = 5 + r() * 16; g.strokeStyle = r() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.09)'; g.lineWidth = .7 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return c;
})();
export function grain(c, k = 1, z = 1) { const g = c.getContext('2d'); g.save(); g.setTransform(z, 0, 0, z, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.fillRect(0, 0, c.width / z, c.height / z); g.restore(); return c; }
/** tope de puntos por unidad de las texturas. En el celu se ve a 720 lineas, 80 por unidad: dibujar a 260 solo gasta memoria */
let tope = 1e9; export const topeTexturas = (n) => tope = n;
export const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** lo que esta oculto no recalcula su posicion: al mostrarse se actualiza solo, porque cada objeto rehace su matriz en cada cuadro */
const mover = THREE.Object3D.prototype.updateMatrixWorld; THREE.Object3D.prototype.updateMatrixWorld = function (f) { if (this.visible) mover.call(this, f); };
/** los planos del mismo tamaño comparten geometria */
const planos = new Map(), plano = (w, h) => { const k = w + 'x' + h; let g = planos.get(k); if (!g) planos.set(k, g = new THREE.PlaneGeometry(w, h)); return g; };
let order = 0;
export const nextOrder = () => ++order;
/** plano con textura. lit=recibe luz y sombra, cast=proyecta sombra */
export function plane(t, w, h, { lit = true, cast = true, opacity = 1, add = false, color = '#fff' } = {}) {
  const M = lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial;
  const m = new THREE.Mesh(plano(w, h), new M({ forceSinglePass: true, /* sin esto three dibuja dos veces cada papel */ map: t, color, transparent: true, opacity, alphaTest: cast ? .02 : 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.castShadow = cast; m.receiveShadow = lit; m.renderOrder = nextOrder(); return m;
}
/** draw(g) en unidades de mundo, y hacia arriba, dentro de box=[x0,y0,x1,y1] */
export function drawBox(box, draw, { ppu: p0 = PPU, grainK = 1 } = {}) {
  const [x0, y0, x1, y1] = box, ppu = Math.min(p0, x1 - x0 > 15 ? tope * .75 : tope), c = mkc((x1 - x0) * ppu, (y1 - y0) * ppu), g = c.getContext('2d');
  g.scale(ppu, -ppu); g.translate(-x0, -y1); g.lineJoin = g.lineCap = 'round'; draw(g); return grainK ? grain(c, grainK, ppu / p0) : c;
}
const cache = new Map(), usado = new Map(); let vuelta = 0;
/** olvida lo guardado cuyo nombre empieza asi */
export const olvidar = (pre) => { for (const [k, v] of cache) if (k.startsWith(pre)) { v?.dispose?.(); cache.delete(k); } };
/** al cambiar de nivel suelta los dibujos que no se usaron ni en este ni en el anterior; si vuelven a hacer falta se dibujan de nuevo */
export const barrer = () => { vuelta++; for (const [k, v] of cache) if (usado.get(k) < vuelta - 1) { v?.dispose?.(); cache.delete(k); usado.delete(k); } };
export const memo = (k, f) => { usado.set(k, vuelta); if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
/** objeto suelto de papel, centrado en el centro de su caja */
export function card(key, box, draw, o = {}) { const t = memo('card:' + key, () => tex(drawBox(box, draw, o))); return plane(t, box[2] - box[0], box[3] - box[1], o); }

// ---------- trazos
export const P = {
  el(g, x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry ?? rx, rot, 0, 7); g.fill(); },
  poly(g, pts, c, r = 0) { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); if (r) { g.strokeStyle = c; g.lineWidth = r; g.stroke(); } },
  rect(g, x, y, w, h, c, r = 0) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); },
  line(g, pts, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); },
  curve(g, a, b, c2, d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c2, ...d); g.stroke(); },
  star(g, x, y, r, c, n = 5, k = .45) { const p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } P.poly(g, p, c); },
  text(g, s, x, y, h, c, font = 'Impact', rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(h / 100, -h / 100); g.font = `100px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); },
};

/** logo real de Animalditos (vectorizado del PNG original). h = media altura */
const LG = [[[445, 262], [601, 610], [559, 610], [507, 488], [446, 620], [384, 486], [331, 610], [289, 610]], [[445, 345], [489, 447], [446, 539], [402, 444]]];
export const logo = (g, x, y, h, c, borde = 0, cb = '#000') => { const k = h / 179, q = ([a, b]) => [x + (a - 445) * k, y - (b - 441) * k]; g.beginPath(); for (const p of LG) { p.forEach((v, i) => i ? g.lineTo(...q(v)) : g.moveTo(...q(v))); g.closePath(); } if (borde) { g.strokeStyle = cb; g.lineWidth = borde; g.stroke(); } g.fillStyle = c; g.fill('evenodd'); P.el(g, ...q([445, 446]), 10.5 * k, 10.5 * k, c); };
