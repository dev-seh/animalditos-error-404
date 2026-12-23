// Base de todas las vistas: capas, efectos, avisos, camara. Solo dibuja; las reglas estan en reglas.js de cada nivel.
import { THREE, P, card, clamp, lerp, back, out, twos, jit } from './lib.js';
import { Puppet } from './puppets.js'; import { fondo, obj, letras, humo } from './sets.js';
import { VENTANA } from '../nucleo/ritmo.js'; import './elenco.js'; import './utileria.js'; import './fondos.js';
const S = Math.sin, C = Math.cos;
/** three dibuja por Group.renderOrder: capa mayor, mas adelante */
export const capa = (g, n) => { if (g.userData.n === n) return g; g.userData.n = n; (g.userData.gr ??= (() => { const a = []; g.traverse((o) => o.isGroup && a.push(o)); return a; })()).forEach((o) => o.renderOrder = n); return g; };
export const en = (m, n, s = 1) => { const g = new THREE.Group(); m.scale.setScalar(s); g.add(m); g.m = m; return capa(g, n); };
/** caminar: los brazos cuelgan y se balancean poco, nunca llegan a la horizontal */
export const paso = (t, k = 1, ph = 0) => { const a = S(twos(t) * 14 + ph) * k; return { lL: a * .6, lR: -a * .6, aL: .2 - a * .4, aR: a * .4 - .2, dy: Math.abs(a) * .14 }; };
/** pone el humo en la punta encendida del faso */
export const enPunta = (brasa, faso, x = .62) => { faso.updateWorldMatrix(true, false); faso.localToWorld(brasa.position.set(x, 0, 0)); brasa.position.z = .5; };
/** el faso va en la boca, prendido */
export const enBoca = (p, faso, largo = .68, k = .8) => { const [x, y] = p.def.face.mouth; faso.scale.setScalar(k); return p.hold('head', faso, x + .04 + largo * k, y + .03, .06); };
/** boca del muñeco en el mundo, sin contar inclinaciones: [adelante, arriba] */
export const boca = (p) => { const [x, y] = p.def.face.mouth; return [x + 1.1, y]; };
/** bolas de humo del ataque: pone(x, y, tamaño, giro) dibuja una; cola(x, y, tamaño) la estela. q va de 0 a 1 en el viaje y despues se deshace */
export const dibujarHumito = (h, t, pone, cola) => { const d = t - h.t, q = d / h.dur, k = (h.q == 'perfecto' ? .8 : h.q ? .62 : .32) * (h.ancho ? 1.5 : 1) * (h.fuego ? 1.7 : 1); if (d < 0) return; if (q < 1) { const x = lerp(h.x0, h.x1, q), y = lerp(h.y0, h.y1, q); pone(x, y, k * (.55 + q * .45), -t * 9 * h.m); for (let i = 1; i < 4; i++) if (q > i * .12) cola(lerp(h.x0, h.x1, q - i * .12), lerp(h.y0, h.y1, q - i * .12) + S(t * 14 + i) * .08, k * (.62 - i * .12)); }
  else { const u = (d - h.dur) / .24; for (let i = 0; i < (h.ancho ? 7 : 5); i++) { const a = i * 2.4; cola(h.x1 + C(a) * u * 1.1 * k * 1.4, h.y1 + S(a) * u * .8 * k * 1.4 + u * .3, k * .75 * (1 - u)); } }
  if (h.gira) { const u = d / (h.dur + .24); for (let i = 0; i < 10; i++) { const a = i * .628 + t * 5; cola(h.cx + C(a) * (.6 + u * 2.6), h.y1 + S(a) * (.2 + u * .5), .8 * (1 - u)); } } };
export const vivo = (h, t) => t < h.t + h.dur + .24;
const L = { lit: false, cast: false };
export const nube = (k, c, b) => card('nb' + k, [-1.3, -1.3, 1.3, 1.3], (g) => { for (const [col, m] of [[b, .12], [c, 0]]) { P.el(g, 0, 0, .72 + m, .72 + m, col); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P.el(g, C(a) * .66, S(a) * .66, .33 + m, .33 + m, col); } } }, { ppu: 150 });
const mudo = () => 'X';
/** color del aro segun el boton; VERDE = tocar ya; ROJO = se paso, o peligro */
const TINTA = { A: '#ff9a3c', B: '#b78bff', AB: '#ffd95a', x: '#fff6e0' }, VERDE = '#8dff5a', ROJO = '#ff6a5a', LLEGA = .8;
const arco = (k, w) => card('arco' + k, [-1.4, -1.4, 1.4, 1.4], (g) => { g.strokeStyle = '#fff'; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 1.12, 0, 7); g.stroke(); }, { ...L, ppu: 110, grainK: 0 }), ovalo = (k, w) => card('ovalo' + k, [-1.35, -.5, 1.35, .5], (g) => { g.strokeStyle = '#fff'; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, 1.15, .32, 0, 0, 7); g.stroke(); }, { ...L, ppu: 100, grainK: 0 });
export class Vista {
  constructor(stage, sim, opc, nomb = () => ({ A: 'A', B: 'B' })) {
    this.stage = stage; this.sim = sim; this.opc = opc; this.nomb = nomb; this.trauma = 0; this.R = new THREE.Group(); this.oc = []; this.fijos = []; this.pools = {}; this.ptr = {}; stage.scene.add(this.R);
    this.pool('pum', () => obj('brilla'), 4, 180, 2.4); this.pool('chispa', () => card('chispa', [-.3, -.3, .3, .3], (g) => P.star(g, 0, 0, .28, '#ff9a3c', 4, .35), L), 24, 180); this.pool('polvo', () => nube('p', '#f1ecdf', '#cfc6b0'), 16, 175);
    this.pool('aro', () => card('aroB', [-1.3, -1.3, 1.3, 1.3], (g) => { g.strokeStyle = '#fff6e0'; g.lineWidth = .14; g.beginPath(); g.arc(0, 0, 1.12, 0, 7); g.stroke(); }, { ...L, ppu: 110 }), 8, 191);
    this.pool('diana', () => card('diana', [-1.4, -1.4, 1.4, 1.4], (g) => { for (const [c, w] of [['#1a1430', .3], ['#fff6e0', .1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 1.12, 0, 7); g.stroke(); } }, { ...L, ppu: 110 }), 10, 189); this.pool('cierra', () => arco('f', .15), 10, 191); this.pool('ya', () => arco('g', .34), 4, 192); this.pool('cierre', () => ovalo('f', .07), 2, 9); this.pool('cierreYa', () => ovalo('g', .15), 2, 9);
    for (const k of ['A', 'B', 'J', 'K', 'AB', 'JK', 'AoB', 'JoK', 'pega']) this.pool('b' + k, () => obj('b' + k, { cast: false }), k == 'JK' || k == 'AB' ? 5 : 9, 190);
    this.pool('hoja', () => obj('hoja'), 10, 60, .8);
    this.pool('elipse', () => card('elipse', [-1.3, -.42, 1.3, .42], (g) => { g.strokeStyle = '#c9f2a8'; g.lineWidth = .09; g.beginPath(); g.ellipse(0, 0, 1.15, .32, 0, 0, 7); g.stroke(); }, { ...L, ppu: 100 }), 3, 9); this.pool('zona', () => card('zonaR', [-1.6, -.5, 1.6, .5], (g) => P.el(g, 0, 0, 1.4, .36, '#e23b2e'), { ...L, ppu: 90, opacity: .55 }), 4, 8);
    this.tx = {}; for (const [k, s, h, f] of [['perfecto', '¡PERFECTO!', .6, ['#ffd95a']], ['bien', 'BIEN', .5, ['#8fe0a8']], ['mal', '¡UH!', .7, ['#ff6a5a']], ['temprano', '¡TEMPRANO!', .6, ['#ffb35a']], ['tarde', '¡TARDE!', .6, ['#ff6a5a']], ['doble', '¡LOS DOS!', .6, ['#ffd95a']], ['eraA', '¡ERA A!', .65, ['#ff9a3c']], ['eraJ', '¡ERA J!', .65, ['#ff9a3c']], ['eraB', '¡ERA B!', .65, ['#b78bff']], ['eraK', '¡ERA K!', .65, ['#b78bff']], ['antes', 'ANTES', .34, ['#ffb35a']], ['despues', 'TARDE', .34, ['#ff8a7a']], ['contra', '¡CONTRA!', .75, ['#6fd3ff']], ['fuego', '¡FOGONAZO!', .85, ['#ff9a3c', '#ffd95a']], ['molinete', '¡MOLINETE!', .85, ['#6fd3ff', '#f3e9d2']], ['quien0', '¡SEH!', .8, ['#6fa0ff']], ['quien1', '¡BRIZ!', .8, ['#7fce5e']], ['super', '¡FASO GIGANTE!', 1.3, ['#b8ff6a', '#ffd95a']]]) this.texto(k, s, h, f);
    this.armar?.(); this.R.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); this.reiniciar();
  }
  texto(k, s, h, f, n = 195) { const l = letras(s, h, { fill: f }); capa(l, n); this.R.add(l); this.oc.push(l); return this.tx[k] = l; }
  /** varias copias de un objeto; saca(k) devuelve la proxima libre de este cuadro */
  pool(k, f, n, cap, s = 1) { this.pools[k] = Array.from({ length: n }, () => { const g = en(f(), cap, s); this.R.add(g); this.oc.push(g); return g; }); }
  objs(k, n, cap, s = 1) { this.pool(k, () => obj(k), n, cap, s); }
  saca(k, x, y, s = 1, r = 0, cap) { const i = this.ptr[k] = (this.ptr[k] ?? -1) + 1, m = this.pools[k][i]; if (!m) return null; m.visible = true; m.position.set(x, y, .5); m.scale.set(s, Math.abs(s), 1); m.rotation.z = r; if (cap != null) capa(m, cap); return m; }
  pu(id, n = 30) { const p = capa(new Puppet(id), n); this.R.add(p); this.oc.push(p); return p; }
  pus(id, n, cap = 30) { this.pools['@' + id] = Array.from({ length: n }, () => this.pu(id, cap)); }
  sacaPu(id) { const i = this.ptr['@' + id] = (this.ptr['@' + id] ?? -1) + 1, m = this.pools['@' + id]?.[i]; if (m) m.visible = true; return m; }
  uno(k, cap, s = 1) { const g = en(obj(k), cap, s); this.R.add(g); this.oc.push(g); return g; }
  /** capas de fondo [[nombre, factor]]; factor 0 no se mueve, 1 va con el piso */
  capas(l, cap0 = -20) { l.forEach(([k, f], i) => { const n = f ? 2 : 1, an = k == 'calle' ? 60 : 21; for (let j = 0; j < n; j++) { const g = en(fondo(k), cap0 + i); g.position.z = i * .01; this.R.add(g); this.fijos.push({ g, f, an, j, k }); } }); }
  rodar(av) { this.avUlt = av; for (const { g, f, an, j } of this.fijos) if (f) { const x = -(((av * f) % an) + an) % an; g.position.x = x + j * an; } }
  limpiar() { for (const o of this.oc) o.visible = false; this.ptr = {}; this.stage.reset(); this.R.visible = true; this.prox = Math.min(...(this.sim.act ?? []).filter((a) => a.b && !a.listo).map((a) => a.t), ...(this.sim.mal ?? []).map((e) => e.atk?.t ?? 1e9)); }
  precalentar() { const { r, scene } = this.stage, v = []; scene.traverse((o) => { v.push([o, o.visible]); o.visible = true; }); this.stage.cam(0, 0, 1); r.render(scene, this.stage.camera); for (const [o, a] of v) o.visible = a; }
  soltar() { this.stage.scene.remove(this.R); this.R.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); }
  reiniciar() { this.lugar = {}; this.pums = []; this.hum = []; this.cart = null; this.superT = this.barrido = null; this.trauma = 0; this.zc = this.xc = undefined; this.alReiniciar?.(); }
  // ---------- piezas comunes
  letra(k, x, y, s, z = 1) { const m = this.tx[k]; if (!m) return; m.visible = s > .01; m.position.set(x, y, 1); m.scale.setScalar(Math.max(.01, s * z)); }
  cartel(k, x, y) { this.cart = { k, t: this.sim.t, x: clamp(x, -5.6, 5.6), y: clamp(y, -3.5, 2.6) }; }
  pum(x, y, n = 3, espera = 0) { this.pums.push({ x, y, t: this.sim.t + espera, n }); if (this.pums.length > 4) this.pums.shift(); }
  sac(v) { this.trauma = Math.min(1, this.trauma + v); }
  /** boton que hay que apretar; con t0, el aro de su color se cierra y llega al blanco justo cuando toca. La proxima nota se ve entera, las otras tenues */
  boton(b, x, y, s = .7, t0 = null, op = 1) { const n = this.nomb(), k = b == 'AB' ? 'b' + (n.A == 'J' ? 'JK' : 'AB') : b == 'x' ? 'b' + (n.A == 'J' ? 'JoK' : 'AoB') : b == 'A' || b == 'B' ? 'b' + n[b] : 'b' + b, m = this.saca(k, x, y, s * (t0 != null && this.esYa(t0) ? 1.25 : 1)); if (m) m.m.material.opacity = t0 != null && t0 > this.prox + .02 ? op * .6 : op; if (t0 != null) this.aro(x, y, t0, s, 2, TINTA[b]); return m; }
  /** momento de tocar: la ventana de PERFECTO */
  esYa(t0) { return Math.abs(t0 - this.sim.t) <= VENTANA.perfecto * this.sim.holgura; }
  tinta(k, x, y, s, c, op = 1) { const m = this.saca(k, x, y, s); if (m) { m.m.material.color.set(c); m.m.material.opacity = op; } return m; }
  /** lugar fijo donde se toca, para los niveles en que la nota viaja */
  meta(x, y, s = .6) { const m = this.saca('diana', x, y, s * LLEGA); if (m) m.m.material.opacity = .5; }
  aro(x, y, t0, s = .7, p = 2, color = TINTA.x) { const d = t0 - this.sim.t, lim = VENTANA.bien * this.sim.holgura, lejos = t0 > this.prox + .02, q = d / (this.sim.g.p * (lejos ? Math.min(p, 1) : p)); if (q > 1 || d < -lim) return; this.lugar[t0] = [x, y]; const m = this.saca('diana', x, y, s * LLEGA); if (m) m.m.material.opacity = lejos ? .5 : 1;
    if (this.esYa(t0)) { this.tinta('ya', x, y, s * LLEGA * 1.12, VERDE); return; } if (d < 0) this.tinta('cierra', x, y, s * LLEGA, ROJO, clamp(1 + d / lim) + .25); else this.tinta('cierra', x, y, s * (LLEGA + q * (lejos ? .7 : 1.25)), color, (lejos ? .4 : .6) + .4 * (1 - q)); }
  /** algo que hay que esquivar, no apretar: aro rojo, sin verde */
  peligro(x, y, t0, s = .5, p = 2) { const q = (t0 - this.sim.t) / (this.sim.g.p * p); if (q >= 0 && q <= 1) this.tinta('cierra', x, y, s * (LLEGA + q * 1.25), ROJO); }
  /** pulso en el piso: el ovalo de afuera se cierra durante todo el pulso y llega al de adentro justo cuando hay que tocar */
  pulsoPiso(x, y, s = .7, color = '#c9f2a8', cap = 9) { const { g, t } = this.sim, k = g.k(t), f = k - Math.floor(k), a = this.tinta('cierre', x, y, s * (1 + (1 - f) * .85), color, .15 + f * .75); if (a) capa(a, cap); if (this.esYa(g.t(Math.round(k)))) capa(this.tinta('cierreYa', x, y, s * 1.04, VERDE), cap); }
  /** antes o tarde, chiquito: abajo del BIEN, o arriba del personaje si pego fuera del pulso */
  verDesvio(t) { const d = this.sim.desvio, c = this.cart; if (!d || t - d.t > .5 || Math.abs(d.err) <= VENTANA.perfecto) return; const k = d.err < 0 ? 'antes' : 'despues', u = t - d.t, j = this.sim.js?.[d.pj] ?? this.sim.j; if (d.q) { if (c?.k == 'bien' && Math.abs(c.t - d.t) < .2) this.letra(k, c.x, c.y - .5 + (t - c.t) * .9, back(u / .1)); } else if (j?.x != null && j.y != null) this.letra(k, clamp(j.x, -6, 6), Math.min(3.4, j.y + (this.altoJ ?? 5.2 * (this.es ?? .62)) + u * .6), back(u / .1)); }
  nubeEn(x, y, q, n = 8) { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4; this.saca('polvo', x + C(a) * q * 2.2, y + Math.abs(S(a)) * q * 1.4, (1 - q)); } }
  get lat() { const k = this.sim.g.k(this.sim.t); return Math.pow(1 - (k - Math.floor(k)), 3); }
  actuar(p, o) { return p.act(this.sim.t, mudo, { silent: 1, ...o }); }
  efectos(t, dt) {
    for (const e of this.pums) { const q = (t - e.t) / .3; if (q < 0 || q > 1) continue; if (q < .6) this.saca('pum', e.x, e.y, 1.05 - q, q * 2); for (let i = 0; i < e.n; i++) { const a = i * 2.4 + e.t; this.saca('chispa', e.x + C(a) * q * 2.3, e.y + S(a) * q * 1.8 - q * q, 1.5 * (1 - q), q * 9); } }
    const c = this.cart; if (c && t >= c.t && t - c.t < .5) this.letra(c.k, c.x, c.y + (t - c.t) * .9, back((t - c.t) / .12)); this.verDesvio(t); if (this.polvoT) this.nubeEn(this.polvoT.x, this.polvoT.y, (t - this.polvoT.t) / .45);
    if (this.barrido != null && t - this.barrido < .3 && t >= this.barrido) this.stage.fade(.7 * (1 - (t - this.barrido) / .3));
  }
  camara(t, dt, x = 0, y = 0, z = 1.04, roll = 0) { this.trauma = Math.max(0, this.trauma - dt * 1.8); const k = 1 - Math.exp(-dt * 4); this.xc = lerp(this.xc ?? x, x, k); this.zc = lerp(this.zc ?? z, z, k); const q = this.trauma ** 2 * this.opc.sacudida; this.stage.cam(this.xc + q * .3 * S(t * 53), y + q * .22 * S(t * 71), this.zc * (1 + this.lat * .004), q * .018 * S(t * 37) + roll); }
  /** el cartel de una nota errada va al lado de donde estaba su boton */
  avisar(k, a, x, y) { const l = this.lugar[a?.t]; l ? this.cartel(k, l[0], l[1] + .7) : this.cartel(k, x, y + 2.4); }
  porque(a) { return { temprano: 'temprano', doble: 'doble', boton: 'era' + (this.nomb()[a?.b] ?? 'A') }[a?.motivo] ?? 'mal'; }
  /** efectos genericos de cualquier nivel */
  evento(e) { const j = this.sim.js?.[e.pj] ?? this.sim.j ?? {}, x = e.x ?? j.x ?? 0, y = (e.y ?? j.y ?? 0); if (e.tipo == 'dano') { this.sac(.55); this.avisar(this.porque(e.a), e.a, x, y); } else if (e.tipo == 'errada' && e.a?.motivo) this.avisar(this.porque(e.a), e.a, x, y); if (e.tipo == 'temprano' || e.tipo == 'tarde') this.avisar(e.tipo, e.a, x, y); if (e.tipo == 'super') { this.superT = this.sim.t; this.sac(.8); } if (e.tipo == 'cambio') this.cartel('quien' + e.quien, x, y + 3.2); if (e.tipo == 'fase') this.barrido = this.sim.t; this.alEvento?.(e, x, y); }
}
const CARTA = { virus: 1.0, troyano: 1, polilla: 2.2, fantasma: 1, auto: 1, tanque: 1, heli: 1 }, OBJ = { auto: 'patrullero' }, ALT = { virus: .95, troyano: 1.5, fantasma: 1.35, auto: 1.25, tanque: 1.15, heli: 4.2, polilla: 1.6 };
export const TPU = { oveja: 'borrego', lobo: 'lobo', carnero: 'carnero', rata: 'rata', cazador: 'cazador', chancho: 'chancho', perro: 'can' };
/** beat em up dibujado: jugador, companero, malos, bolas, avisos. Los niveles suman lo suyo con antes(), encima() y luz() */
export class VistaPelea extends Vista {
  armar() {
    this.es ??= .62; this.seh = this.pu('seh'); this.briz = this.pu('briz'); const f = () => obj('faso'); this.fS = enBoca(this.seh, f()); this.fB = enBoca(this.briz, f()); for (const p of [this.seh, this.briz]) { p.userData.gr = null; p.userData.n = null; capa(p, 30); }
    for (const [id, n] of Object.entries(this.malos ?? {})) TPU[id] ? this.pus(TPU[id], n) : this.objs(OBJ[id] ?? id, n, 30, CARTA[id]); if (this.malos?.heli) this.objs('helice', this.malos.heli, 50);
    this.pool('bola', () => nube('j', '#c9f2a8', '#4f9e45'), 14, 120, .6); this.pool('cola', () => nube('c', '#e6f5d6', '#a9d68c'), 60, 118, .6); this.pool('humazo', () => nube('c', '#e6f5d6', '#a9d68c'), 9, 40); this.giga = en(obj('faso'), 150, 6); this.R.add(this.giga); this.oc.push(this.giga); this.pool('chorro', () => nube('j', '#c9f2a8', '#4f9e45'), 22, 151); [this.brasa, this.brasa2] = [0, 1].map(() => { const b = capa(humo(5, { dx: .08, up: .6, size: .16, op: .5 }), 60); this.R.add(b); this.oc.push(b); return b; }); this.hum = []; if (this.sim.suelta) { const barra = (k, c, m) => this.pool(k, () => card(k, [-m, -.12 - m, 1.4 + m, .12 + m], (g) => P.rect(g, -m, -.09 - m, 1.4 + m * 2, .18 + m * 2, c, .08), { ...L, grainK: 0 }), 2, 131 + (m ? 0 : 1)); barra('aireF', '#1a1430', .07); barra('aire', '#ffffff', 0); this.texto('tos', '¡COF, COF!', .6, ['#e6f5d6']); } this.armarMas?.();
  }
  orden(y) { return 20 + Math.round((-2.5 - y) * 12); }
  alEvento(e, x, y) {
    if (e.tipo == 'humito') { const p = (this.sim.quienes && e.pj != null && this.sim.coop ? this.sim.quienes[e.pj] : this.sim.quien) ? this.briz : this.seh, [bx, by] = boca(p), k = this.es, T = e.e && ALT[e.e.tipo] ? ALT[e.e.tipo] * (this.escala?.(e.e) ?? .8) : 1.3 * k / .62; this.hum.push({ ...e, t: this.sim.t, dur: e.ancho ? .16 : .1, cx: e.x, x0: e.x + e.m * bx * k, y0: e.y + by * k, y1: e.y1 + T }); if (this.hum.length > 8) this.hum.shift(); }
    if (e.tipo == 'impacto') { this.pum(e.x, e.y + 1.5, 3, e.como == 'A' ? .1 : e.como == 'bocanada' ? .16 : 0); this.sac(e.q == 'perfecto' ? .26 : .12); if (e.contra) this.cartel('contra', e.x, e.y + 3.2); else if (e.q && !this.sim.suelta) this.cartel(e.q, e.x, e.y + 3); } if (e.tipo == 'fogonazo') { this.pum(e.x, e.y + 1.5, 9, .1); this.sac(.5); this.cartel('fuego', e.x, e.y + 3.4); }
    if (e.tipo == 'molinete') { this.pum(e.x, e.y + 1.5, 9); this.sac(.5); this.cartel('molinete', e.x, e.y + 3.4); }
    if (e.tipo == 'tos') this.cartel('tos', x, y + 3.3); if (e.tipo == 'baja') this.polvoT = { x: e.e.x, y: e.e.y + .3, t: this.sim.t }; if (e.tipo == 'esquive') this.cartel('bien', x, y + 3); this.mas?.(e, x, y);
  }
  heroe(p, t, o) { const { sim } = this, { j } = sim, pat = sim.quien, dg = pat ? .3 : .22, d = t - j.golpe, go = d >= 0 && d < dg ? 1 - d / dg : 0, gi = t - j.molinete, gira = gi >= 0 && gi < .36, db = t - j.bola, so = db >= 0 && db < .26 ? 1 - db / .26 : 0, a = clamp(Math.hypot(j.vx, j.vy) / 4), w = paso(t, a), m = j.mira, he = t < (j.atur ?? -9), per = sim.fin == 'apagado', sop = Math.max(go, so), ex = this.exhala(t, d, db);
    p.visible = !(t < sim.inv && !he && S(t * 38) > .2 && !this.opc.sinDestellos); this.actuar(p, { x: j.x - m * sop * .1, y: j.y + w.dy * a + (a ? 0 : this.lat * .05), s: this.es, flip: gira ? Math.floor(gi / .06) % 2 == 0 : m < 0, r: (per ? -1.5 : he ? .28 : -.07 * sop) * m, aR: w.aR, aL: w.aL, lL: w.lL, lR: w.lR, head: .12 * sop, mouth: he || per ? 'O' : sop || ex ? 'U' : undefined, brow: sop ? .4 : he ? -.4 : .12, gafas: he ? .3 : 0, lid: per ? 1 : undefined, ...o }); capa(p, this.orden(j.y)); if (ex && p.visible && (p == this.seh ? this.fS : this.fB).visible) { const [bx, by] = boca(p); for (let i = 0; i < 4; i++) { const u = ex - i * .13; if (u > 0) this.saca('cola', j.x + m * (bx * this.es + u * 1.1), j.y + by * this.es + u * .5 + S(i * 2) * .08, .42 * (.4 + u) * (1 - u) * 2); } } }
  /** cada dos compases, si no esta soplando, larga el humo: 0 a 1 */
  exhala(t, d, db) { const k = this.sim.g.k(t) % 8; return k < 1.3 && d > .5 && db > .5 ? k / 1.3 : 0; }
  amigo(p, t, dt, o) { const { b, j } = this.sim, vx = (b.x - (this.bx0 ?? b.x)) / Math.max(dt, .001), a = clamp(Math.abs(vx) / 3); this.bx0 = b.x; const w = paso(t, a, 1.4); p.visible = true; this.actuar(p, { x: b.x, y: b.y + w.dy * a + this.lat * .05, s: this.es * .94, flip: j.mira < 0, aL: w.aL, aR: w.aR, lL: w.lL, lR: w.lR, brow: .1, ...o }); capa(p, this.orden(b.y)); }
  malo(e, t) {
    const { sim } = this, g = sim.g, T = this.escala?.(e) ?? { rata: .56, cazador: .56, chancho: .68, perro: .52, virus: .85, troyano: 1.15, polilla: 1, fantasma: 1, auto: .5, tanque: .6, heli: .7 }[e.tipo], n = this.orden(e.y), m = e.mira, w = paso(t, e.anda ? 1 : 0, e.f * 6), pre = e.atk ? clamp(1 - (e.atk.t - t) / (g.p * 2)) : 0, pg = t - (e.pego ?? -9) < .2, dl = t - e.tocado < .18, mu = e.muerto ? t - e.muerto : 0, y = e.y + (e.alt ?? 0);
    if (TPU[e.tipo]) { const p = this.sacaPu(this.traje?.(e) ?? TPU[e.tipo]); if (!p) return; this.actuar(p, { x: e.x, y: y + w.dy, s: T, flip: m < 0, r: mu ? -m * mu * 9 : dl ? -.25 * m : 0, aR: pg ? 1.2 : e.atk ? lerp(.4, 2.9, back(pre)) : w.aR, aL: pg ? -1 : w.aL, lL: w.lL, lR: w.lR, mouth: mu || dl ? 'O' : e.atk ? 'E' : undefined, brow: mu || dl ? -.4 : .35, lid: mu ? 1 : undefined, ...this.poseM?.(e, t, pre) }); capa(p, n); }
    else { const k = OBJ[e.tipo] ?? e.tipo, vu = ['virus', 'fantasma', 'polilla', 'heli'].includes(e.tipo), al = ALT[e.tipo] * T + (vu ? S(t * 3 + e.f * 9) * .14 : Math.abs(S(t * 16)) * (e.anda ? .05 : 0)), q = 1 + (e.atk ? S(t * 30) * .05 * pre : 0) + this.lat * .04, o = this.saca(k, e.x, y + al, T * q, mu ? mu * 9 : dl ? .3 : pg ? -.3 * m : 0, n); if (!o) return; const der = ['auto', 'troyano', 'tanque', 'heli'].includes(e.tipo) ? m : 1; o.scale.set(T * q * der, T * q * (dl ? .8 : 1), 1); if (e.tipo == 'heli' && !mu) this.saca('helice', e.x + .2 * der * T, y + al + .98 * T, T * (.4 + Math.abs(S(t * 40)) * .6), 0, n + 1); }
    if (e.atk) { const ax = clamp(e.x, -7, 7), ay = Math.min(3.1, y + (this.altoAviso?.(e) ?? (ALT[e.tipo] ? ALT[e.tipo] * T + 1.3 : 4.75 * T + .5))); /* sin compas: signo mientras amaga, boton cuando se tira */ if (!sim.suelta) this.boton('A', ax, ay, .55, e.atk.t); else if (sim.abierto(e)) this.boton('A', ax, ay, .8); else this.saca('bpega', ax, ay, .3 + .25 * pre); }
    if (!e.atk && !mu && e.hp < e.max && e.max > 5) { /* se nota en los golpes; sin barra */ }
  }
  /** aire que queda, arriba de la cabeza; lleno no se muestra */
  pulmonDe(j) { const { sim } = this, { aire } = sim.pulmon; if (aire >= .99 && !sim.tose) return; const x = j.x - .7, y = j.y + 5.4 * this.es, m = (this.saca('aireF', x, y), this.saca('aire', x, y)); if (m) { m.scale.x = Math.max(.02, aire); m.m.material.color.set(sim.tose ? '#ff6a5a' : aire < .35 ? '#ffb35a' : '#b8f08a'); } }
  /** humo de la punta y cuales fasos se ven, antes de dibujar a los que fuman */
  humear(b, faso, si, t) { b.visible = si && !this.sim.pase; if (!b.visible) return; enPunta(b, faso); b.userData.go(t); }
  dibujar(t, dt) {
    this.limpiar(); const { sim } = this, { j } = sim, sw = sim.quien, pj = sw ? this.briz : this.seh, pb = sw ? this.seh : this.briz; this.rodar(sim.av); this.antes?.(t, dt);
    const l = this.lat, aro = (j, c) => { const z = .8 * this.es / .62, m = this.saca('elipse', j.x, j.y - .02, z); if (m) m.m.material.opacity = .6; if (!sim.suelta) this.pulsoPiso(j.x, j.y - .02, z, c); }; if (!sim.suelta || sim.coop) aro(j); if (sim.suelta) for (const i of sim.indices) sim.como(i, () => this.pulmonDe(sim.j));
    if (sim.coop) { const de = sim.tiene == null ? null : sim.quienes[sim.tiene]; this.fS.visible = !sim.pase && de !== 1; this.fB.visible = !sim.pase && de !== 0; aro(sim.js[1], '#ff9a3c'); this.pools.elipse[1].m.material.color.set('#ff9a3c'); for (const i of [1, 0]) sim.como(i, () => this.heroe(sim.quien ? this.briz : this.seh, t, this.poseJ?.(t))); this.humear(this.brasa, this.fS, this.fS.visible && this.seh.visible, t); this.humear(this.brasa2, this.fB, this.fB.visible && this.briz.visible, t); }
    else { this.fS.visible = !sw && !sim.pase; this.fB.visible = !!sw && !sim.pase; this.heroe(pj, t, this.poseJ?.(t)); this.amigo(pb, t, dt, this.poseB?.(t)); this.humear(this.brasa, sw ? this.fB : this.fS, pj.visible, t); }
    this.hum = this.hum.filter((h) => vivo(h, t)); for (const h of this.hum) dibujarHumito(h, t, (x, y, s, r) => this.saca('bola', x, y, s, r), (x, y, s) => this.saca('cola', x, y, s));
    for (const e of sim.mal) this.malo(e, t);
    for (const n of sim.nubes) { const q = clamp((t - n.nace) / .2) * clamp((n.hasta - t) / .3), k = (n.q == 'perfecto' ? 1 : n.q ? .85 : .5) * q; for (let i = 0; i < 9; i++) { const a = i * 2.4, m = this.saca('humazo', n.x + C(a) * (.35 + i * .11) + S(t * 1.7 + i) * .1, n.y + .45 + (i % 3) * .62 + S(t * 2.1 + i * 2) * .1, k * (.72 + (i % 2) * .16) * (1 + this.lat * .1), t * (i % 2 ? .6 : -.6), this.orden(n.y) + 1); if (m) { m.m.material.transparent = true; m.m.material.opacity = .72; } } }
    for (const b of sim.bolas) { const k = b.q == 'perfecto' ? .9 : b.q ? .65 : .35; const sube = lerp(2.7 * this.es, 1.3, clamp((t - (b.nace ?? -9)) / .2)); this.saca('bola', b.x, b.y + sube, k * (1 + S(t * 22) * .06), -t * 9 * Math.sign(b.v)); if (b.q) for (let i = 1; i < 5; i++) this.saca('cola', b.x - Math.sign(b.v) * i * .36, b.y + sube + S(t * 14 + i) * .1, k * (.75 - i * .12)); }
    if (this.superT != null && sim.enSuper) { const j = sim.js?.[sim.superDe] ?? sim.j, q = (t - this.superT) / (sim.g.p * 4), en2 = out(q / .2), m = j.mira; this.giga.visible = true; this.giga.position.set(j.x + m * lerp(-6, 1.6, en2), j.y + 2.3, .9); this.giga.scale.set(m, 1 + l * .06, 1); if (q > .15) for (let i = 0; i < 22; i++) { const u = (q * 5 + i / 22) % 1; this.saca('chorro', j.x + m * (5.5 + u * 8), j.y + 2.2 + S(i * 2.7 + t * 9) * .5 * (1 + u), .7 + u * 1.2); } this.letra('super', 0, 1.7, back(q / .08) * (q > .85 ? (1 - q) / .15 : 1)); this.trauma = Math.max(this.trauma, .4 * (1 - q)); if (!this.opc.sinDestellos) this.stage.light({ amb: '#c9ffb0', ambI: 1.6 }); }
    this.encima?.(t, dt); this.efectos(t, dt); this.camara(t, dt, clamp((sim.coop ? (sim.js[0].x + sim.js[1].x) / 2 : j.x) * .06, -.3, .3), -.32, 1.05);
  }
}
