// Animacion de los golpes: poses por momento, puños, estelas y luces de la serie. Lo usan las peleas (vista.js) y el 17.
import { P, card, clamp, lerp, out } from './lib.js'; import { GOLPES, VELOZ } from '../nucleo/golpes.js'; import { VENTANA } from '../nucleo/ritmo.js';
const S = Math.sin, UNO = { eR: 1, eL: 1, eP: 1 };
// Cada golpe: [segundo, cuanto manda sobre la pose de caminar, pose]. Brazos y piernas en radianes: brazo derecho 1.15 = adelante, 2.7 = arriba; izquierdo 2 = adelante; pierna 1.57 = adelante.
// eR eL eP agrandan brazo derecho, izquierdo y pierna; px corre el hombro izquierdo; f: brazo izquierdo por delante del cuerpo; dx dy: corre el cuerpo; inc: inclinacion hacia adelante; est: estira (+) o aplasta (-)
const jab = { aR: 1.62, eR: 1.4, aL: -.9, torso: -.16, lL: -.45, lR: .4, dx: .22, inc: .06, head: .08 }, cruzado = { aL: 2.6, eL: 1.55, px: 1.05, f: 1, aR: -.75, torso: -.3, lL: -.6, lR: .5, dx: .4, inc: .12, head: .16 }, patada = { lR: 1.62, eP: 1.5, lL: -.12, aR: -.5, aL: .9, torso: .34, inc: -.12, dx: .15, dy: .12, head: -.2 }, gancho = { aR: 2.75, eR: 1.6, aL: -.4, torso: .16, lL: -.35, lR: .8, dy: .95, dx: .3, est: .1, head: .15 };
const reves = { aR: 1.95, eR: 1.45, aL: -1.1, torso: -.32, lL: -.4, lR: .35, dx: .25, inc: .08 }, patadon = { lR: 1.75, eP: 1.6, lL: -.2, aR: -.7, aL: -.6, torso: .45, inc: -.2, dx: .35, dy: .2, head: -.25 }, molinete = { lR: 1.45, eP: 1.4, aR: 1.25, aL: -1.25, eR: 1.3, eL: 1.3, torso: .1, dy: .35, lL: -.1 }, codazo = { aL: 2.05, eL: 1.35, px: 1.05, f: 1, aR: -1.35, torso: -.36, lL: -.7, lR: .6, dx: .5, inc: .2, head: .18 }, bocanada = { head: .22, inc: .22, dx: .3, aR: -.95, aL: .95, lL: -.4, lR: .55, torso: .05 }, humareda = { ...bocanada, inc: .34, dx: .45, aR: -1.5, aL: 1.5, lL: -.6, lR: .7, est: -.08 }, pison = { aR: 2.1, aL: -2.1, lR: .1, est: -.12 };
const POSES = {
  jab: [[0, .8, { aR: -.7, torso: .18, inc: -.04 }], [.045, 1, jab], [.12, 1, jab], [.25, 0, jab]], cruzado: [[0, .8, { aL: -.8, torso: .22, f: 1, px: .4 }], [.05, 1, cruzado], [.14, 1, cruzado], [.28, 0, cruzado]],
  patada: [[0, .8, { lR: .7, torso: .1, aR: .5 }], [.055, 1, patada], [.16, 1, patada], [.31, 0, patada]], gancho: [[0, 1, { aR: -.5, torso: -.25, est: -.2, eR: 1.2 }], [.06, 1, gancho], [.2, 1, { ...gancho, dy: 1.25, aR: 2.95 }], [.4, 0, { ...gancho, dy: 0 }]],
  reves: [[0, 1, { aR: -1.5, torso: .34, eR: 1.2, inc: -.08 }], [.07, 1, reves], [.17, 1, { ...reves, aR: 2.45 }], [.36, 0, reves]], patadon: [[0, 1, { lR: 1, torso: -.2, dy: .1, aR: .8 }], [.075, 1, patadon], [.21, 1, patadon], [.38, 0, patadon]], molinete: [[0, 1, { aR: -.6, aL: .6, est: -.12 }], [.05, 1, molinete], [.36, 1, molinete], [.46, 0, molinete]],
  codazo: [[0, 1, { aL: .4, aR: .7, torso: .3, f: 1, px: .5, inc: -.05 }], [.11, 1, codazo], [.2, 1, codazo], [.35, 0, codazo]],
  pison: [[0, 1, { ...pison, lR: 1.25, est: .05 }], [.08, 1, pison], [.15, 1, pison], [.3, 0, pison]], planchazo: [[0, 1, { ...pison, lR: 1.1, dy: 1.1, est: .1 }], [.1, 1, { ...pison, dy: 0, est: -.26 }], [.24, 1, { ...pison, dy: 0, est: -.2 }], [.42, 0, pison]],
  bocanada: [[0, 1, { head: -.3, inc: -.2, aR: 1.5, aL: -.4, est: .06 }], [.07, 1, bocanada], [.22, 1, bocanada], [.36, 0, bocanada]], humareda: [[0, 1, { head: -.4, inc: -.32, aR: 1.7, aL: -.6, est: .14 }], [.09, 1, humareda], [.4, 1, humareda], [.58, 0, humareda]],
  barrida: [[0, .8, { lR: .4 }], [.05, 1, { lR: 1.5, eP: 1.6, torso: .3, aR: -.8, aL: -.5, dx: .2 }], [.15, 1, { lR: 1.5, eP: 1.6, torso: .3, aR: -.8, aL: -.5, dx: .2 }], [.28, 0, { lR: 1.5 }]], voladora: [[0, 1, { lR: 1, torso: .1 }], [.05, 1, { lR: 1.35, eP: 1.6, lL: -.7, torso: .2, aR: -1, aL: -.6, inc: -.1 }], [.2, 1, { lR: 1.35, eP: 1.6, lL: -.7, torso: .2, aR: -1, aL: -.6, inc: -.1 }], [.32, 0, { lR: 1.35 }]],
};
const mezcla = (a, b, u) => { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) r[k] = lerp(a[k] ?? UNO[k] ?? 0, b[k] ?? UNO[k] ?? 0, u); r.f = a.f || b.f; return r; };
const cuadro = (l, d) => { if (d < 0 || d >= l.at(-1)[0]) return null; let i = 0; while (d >= l[i + 1][0]) i++; const [a, wa, p] = l[i], [b, wb, q] = l[i + 1], u = out((d - a) / (b - a)); return { w: lerp(wa, wb, u), p: mezcla(p, q, u) }; };
export const ALTO = 3.3;
/** bajon: sube dandole una seca (cabeza atras), cae y suelta todo el humo contra el piso */
const bajon = (e, t) => { const u = clamp((t - e.t) / (e.cae - e.t)); if (t < e.cae) return { w: 1, p: u < .6 ? { dy: ALTO * out(u / .6), aR: 1.7, aL: -.9, lL: -.5, lR: .9, est: .08, head: -.32, inc: -.15 } : { dy: ALTO * (1 - ((u - .6) / .4) ** 2), aR: 2.4, aL: -2.4, lL: -.9, lR: .9, inc: .2, head: .1 } }; const q = clamp((t - e.cae) / .38); return { w: 1 - q * q, p: { dy: 0, aR: 1.45, aL: -1.45, lL: -.8, lR: .8, est: -.3, head: .28, inc: .12 } }; };
/** el molinete da varias vueltas y el codazo una: si en este momento se ve de atras */
export const deAtras = (j, t) => { const d = (t - j.golpe) * (j.g?.pegado ? VELOZ : 1), n = { molinete: .36, codazo: .12 }[j.g?.k]; return d >= 0 && d < n && Math.floor(d / .06) % 2 == 1; };
/** lo que esta haciendo el jugador ahora: {w, p} o null */
export const pose = (j, t) => j.esp?.k == 'bajon' ? bajon(j.esp, t) : j.g && POSES[j.g.k] ? cuadro(POSES[j.g.k], (t - j.golpe) * (j.g.pegado ? VELOZ : 1)) : null;
/** mezcla la pose del golpe con la de siempre. m: para donde mira; s: tamaño */
export function aplicar(o, a, m, s) {
  if (!a) return o; const { w, p } = a, v = { ...o }; for (const k of ['aR', 'aL', 'lR', 'lL', 'torso', 'head']) v[k] = lerp(o[k] ?? 0, p[k] ?? 0, w); for (const k of ['eR', 'eL', 'eP']) v[k] = lerp(1, p[k] ?? 1, w);
  v.pxL = (p.px ?? 0) * w; v.frenteL = p.f; v.x = o.x + (p.dx ?? 0) * w * m * s / .62; v.y = o.y + (p.dy ?? 0) * w * s / .62; v.r = lerp(o.r ?? 0, -(p.inc ?? 0) * m, w); v.sy = (o.sy ?? 1) * (1 + (p.est ?? 0) * w); return v;
}
/** puños: se ven solo al pegar con esa mano */
const MANO = { seh: [1.25, .89, '#d9a484', '#a8745a'], briz: [1.16, 1.27, '#e2b498', '#b58267'] };
export function armarPunos(p) { const [x, y, c, b] = MANO[p.pid], f = () => card('puno' + p.pid, [-.4, -.4, .4, .4], (g) => { P.el(g, 0, 0, .33, .31, b); P.el(g, 0, .01, .29, .27, c); for (const k of [-.12, 0, .12]) P.line(g, [[k, -.24], [k, -.08]], b, .035); P.line(g, [[-.2, .06], [.12, .1]], b, .04); }); p.punos = [p.hold('armR', f(), x, y), p.hold('armL', f(), -x, y)]; p.userData.gr = p.userData.n = null; punos(p, null); }
export const punos = (p, a) => { p.punos[0].visible = !!a && (a.p.eR ?? 1) > 1.05 && a.w > .2; p.punos[1].visible = !!a && (a.p.eL ?? 1) > 1.05 && a.w > .2; };
// estelas: [forma, x, y, tamaño, giro], en medidas del muñeco
const ESTELA = { jab: ['raya', 1.5, 1.9, 1, 0], cruzado: ['raya', 1.8, 1.85, 1.35, -.05], patada: ['media', 1.1, 1.3, 1, -.15], gancho: ['media', .9, 2.7, 1.5, .75], reves: ['media', 1, 2.2, 1.6, .1], codazo: ['media', 1.3, 1.9, 1.35, -.15], patadon: ['raya', 2.1, 1.6, 1.9, .06], barrida: ['raya', 1.7, .5, 1.3, 0], voladora: ['media', 1.2, 1.4, 1.2, -.3] };
const L = { lit: false, cast: false, grainK: 0 };
const cuenta = (s, h) => () => card('cuenta' + s, [-.5, -.5, .5, .5], (g) => { P.el(g, 0, 0, .45, .45, '#1a1430'); P.el(g, 0, 0, .385, .385, '#fff'); P.text(g, s, 0, -.02, h, '#1a1430'); }, { ...L, ppu: 150 });
export const FORMAS = {
  c1: cuenta('1', .62), c2: cuenta('2', .62), c3: cuenta('3', .62), cYA: cuenta('YA', .44),
  borde: () => card('borde', [-.6, -.6, .6, .6], (g) => { P.el(g, 0, 0, .52, .52, '#fff'); }, { ...L, ppu: 100 }),
  media: () => card('media', [-1.2, -1.2, 1.2, 1.2], (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(-.1, 0, 1.1, -1.25, 1.25); g.arc(-.42, 0, 1.15, 1.08, -1.08, true); g.closePath(); g.fill(); }, { ...L, ppu: 120 }),
  raya: () => card('raya', [-1.2, -.35, 1.2, .35], (g) => { for (const [y, a, h] of [[.2, -.7, .05], [0, -1.1, .09], [-.2, -.5, .05]]) P.poly(g, [[a, y], [1, y + h], [1.15, y], [1, y - h]], '#fff'); }, { ...L, ppu: 120 }),
  pip: () => card('pip', [-.3, -.3, .3, .3], (g) => { P.el(g, 0, 0, .27, .27, '#1a1430'); P.el(g, 0, 0, .19, .19, '#fff'); }, { ...L, ppu: 150 }),
};
const COLOR = ['#cfe0ff', '#d8ffb0'], ORO = '#ffd95a';
/** pone(forma, x, y, tamaño, giro, color, opacidad, lado) dibuja una */
export function estela(j, t, q, x, y, s, pone) {
  const m = j.mira, g = j.g, d = t - j.golpe, c = g?.q ? COLOR[q] : '#ffffff', op = g?.q ? .9 : .4;
  if (!g || d < 0) return; if (g.k == 'molinete') { if (d < .36) for (const k of [0, 3.14]) { const a = d * 17 + k; pone('media', x + Math.cos(a) * 1.5 * s, y + 1.7 * s + S(a) * .35 * s, 1.5 * s, Math.cos(a) < 0 ? 3.14 : 0, ORO, .85 * (1 - d / .5), 1); } return; }
  const e = ESTELA[g.k]; if (!e || d < .03 || d > .2) return; const u = (d - .03) / .17, [k, ex, ey, es, r] = e, oro = GOLPES[q].at(-1).k == g.k && g.q; pone(k, x + m * (ex + u * .5) * s, y + (ey + (g.k == 'gancho' ? u * .8 : 0)) * s, es * s * 1.25 * (1 + u * .25), (r + (k == 'media' ? u * .3 : 0)) * m, oro ? ORO : c, op * (1 - u * u), m);
}
/** humo de los especiales. x y: pies; bx by: punta del faso, desde los pies; echa(x, y, tamaño, brasa) dibuja un globo de humo, o la brasa */
export function humoEspecial(j, t, x, y, s, [bx, by], echa) {
  const m = j.mira, e = j.esp, g = j.g, d = t - j.golpe;
  if (e?.k == 'bajon' && t < e.cae) { const u = clamp((t - e.t) / (e.cae - e.t)), dy = bajon(e, t).p.dy * s / .62, px = x + m * bx * s, py = y + dy + by * s; if (u < .6) { echa(px, py, .7 + u * 1.6 + S(t * 40) * .15, 1); for (let i = 0; i < 5; i++) { const v = (u * 2.5 + i / 5) % 1, a = i * 2.4 + t * 3; echa(px + Math.cos(a) * (1 - v) * 1.1, py + S(a) * (1 - v) * .9, .4 * v); } } else for (let i = 0; i < 7; i++) echa(x + m * (bx * s * .7 + S(i * 2.1 + t * 9) * .22), py + i * .42, .75 - i * .08); return; }
  if (g?.k != 'bocanada' && g?.k != 'humareda' || d < 0) return; const gr = g.k == 'humareda', du = gr ? .75 : .42, u = (d - .04) / du, n = gr ? 16 : 8; if (d < .06) echa(x + m * bx * s, y + by * s, 1.3, 1);
  if (u > 0 && u < 1) for (let i = 0; i < n; i++) { const v = u * 1.9 - i / n * .9; if (v <= 0 || v >= 1) continue; const l = v ** .8 * (gr ? 4.4 : 2.1), ab = l * (gr ? .3 : .24); echa(x + m * (bx * s + .3 + l), y + (by - .25) * s + S(i * 2.4) * ab, (.35 + l * (gr ? .3 : .28)) * (1 - v ** 3)); }
  if (e && j.emb) for (let i = 0; i < 5; i++) echa(x - m * (.6 + i * .5), y + (1.1 + (i % 3) * .75) * s, .6 - i * .08);
}
/** el humo del bajon se abre por el piso para los dos lados. u: 0 a 1; r: hasta donde */
export function derrame(x, y, u, r, echa) { if (u <= 0 || u >= 1) return; const l = out(u) * r; for (let i = 0; i < 16; i++) { const q = .35 + (i >> 2) * .22, d = i % 2 ? 1 : -1; echa(x + d * l * q, y + .3 + (i >> 1) % 2 * .55 * (1 + u) + S(i * 2.4) * .2, (.7 + q * .6) * (1 - u ** 3)); } }
/** luces de la serie arriba de la cabeza. Las que ya entraron quedan prendidas; la que sigue es grande y cuenta 1 2 3 YA, una semicorchea cada uno: el YA cae en el pulso.
 *  Verde con YA = ahora. El 2 cae en la corchea del medio, que tambien vale: borde verde */
export function luces(sim, j, x, y, pone) {
  const n = sim.golpes.length, va = sim.serie(j), { g, t } = sim, k = g.k(t), f = k - Math.floor(k), re = t - (j.remate ?? -9) < .3, s = Math.floor(f * 4 + .5) % 4, ya = !s, mitad = s == 2 && Math.abs(g.error(t, 2)) <= VENTANA.corchea;
  const X = (i) => x + (i - (n - 1) / 2) * .42 + (re ? 0 : Math.sign(i - va) * .3);
  for (let i = 0; i < n; i++) if (re || i != va) pone('pip', X(i), y, i < va || re ? .75 : .5, 0, re ? ORO : i < va ? '#ff9a3c' : '#5a5478', 1, 1);
  if (re) return; const px = X(va), u = (f * 4 + .5) % 1; if (mitad) pone('borde', px, y + .1, 1.12, 0, '#8dff5a', 1, 1);
  pone(ya ? 'cYA' : 'c' + s, px, y + .1, ya ? 1.2 : 1 + .14 * (1 - u) ** 2, 0, ya ? '#8dff5a' : '#fff6e0', 1, 1);
}
