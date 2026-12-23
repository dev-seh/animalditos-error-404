// Escena final de un nivel: arranca donde quedo la jugada, con los mismos muñecos y fondos, dura lo que le queda al tema y termina en negro para que entre la cinematica.
import { THREE, clamp, lerp, ease } from './lib.js'; import { Puppet } from './puppets.js'; import { obj } from './sets.js'; import { capa, en, paso, nube, enPunta } from './vista.js';
const S = Math.sin, C = Math.cos, mudo = () => 'X', DIST = 24;
/** guion de un final (ver src/cine/finales.js):
 *  nace {muñeco: {x, y, s, flip}} donde aparece el que no estaba en el nivel; act: como arrancan; mas {objeto: cantidad}
 *  pasos [[u, {act, fx, sac, sirena}]]: u de 0 a 1 en la escena, se corre al pulso mas cercano; cartel: donde va el puntaje, en % del ancho; quedan: pools del nivel que siguen a la vista
 *  antes: dibuja el decorado del nivel; rueda [v0, v1, u]: el fondo pasa de v0 a v1; z, cx, cy: camara; al(f, {t, u, k, l, dt}): dibujo propio */
export class Final {
  constructor(stage, vista, guion, opc, audio) {
    Object.assign(this, { stage, vista, guion, opc, audio, oc: [], pools: {}, ptr: {}, trauma: 0, listo: false }); this.R = vista.R; this.ac = {};
    const enPool = new Set(Object.entries(vista.pools ?? {}).flatMap(([k, l]) => k[0] == '@' ? l : [])), tiene = {}; vista.R.traverse((o) => { if (o.pid && !enPool.has(o)) (tiene[o.pid] ??= []).push(o); });
    const nombres = new Set([guion.act, guion.nace, ...(guion.pasos ?? []).map((p) => p[1].act)].flatMap((a) => Object.keys(a ?? {})));
    for (const k of nombres) { const pid = k.replace(/\d+$/, ''), i = +(k.slice(pid.length) || 0), ya = !guion.nace?.[k] && tiene[pid]?.[i]; this.ac[k] = ya || this.mete(capa(new Puppet(pid), 30)); }
    for (const [k, n] of Object.entries(guion.mas ?? {})) this.pool(k, () => obj(k), n, 28); this.pool('polvo', () => nube('p', '#f1ecdf', '#cfc6b0'), 20, 62); this.pool('estrella', () => obj('estrella'), 14, 64); guion.armar?.(this);
    this.R.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  }
  mete(o) { o.visible = false; this.R.add(o); this.oc.push(o); return o; }
  pool(k, f, n, cap, s = 1) { this.pools[k] = Array.from({ length: n }, () => this.mete(en(f(), cap, s))); }
  saca(k, x, y, s = 1, r = 0, cap) { const i = this.ptr[k] = (this.ptr[k] ?? -1) + 1, m = this.pools[k]?.[i]; if (!m) return null; m.visible = true; m.position.set(x, y, .5); m.scale.set(s, Math.abs(s), 1); m.rotation.z = r; if (cap != null) capa(m, cap); return m; }
  /** objeto que ya tiene el nivel */
  pon(o, x, y, r = 0) { o.visible = true; o.position.set(x, y, o.position.z); o.rotation.z = r; return o; }
  iniciar(t0, t1) {
    const { vista: v, guion: G, stage } = this, { g } = v.sim, c = stage.camera; this.listo = true; this.t0 = t0; this.p = g.p; this.K = Math.max(4 / g.p, (t1 - t0) / g.p); this.i = 0; this.est = {};
    this.xc = c.position.x; this.yc = c.position.y; this.zc = DIST / c.position.z; const a = stage.amb, k = stage.key; this.luz = { amb: '#' + a.color.getHexString(), ambI: a.intensity, key: '#' + k.color.getHexString(), keyI: k.intensity }; this.av = v.avUlt ?? v.sim.av ?? 0;
    this.quedan = (G.quedan ?? []).flatMap((k) => v.pools?.[k] ?? v[k] ?? []).filter((o) => o.visible); this.fuma = [[v.brasa, v.fS ?? v.faso, v.seh], [v.brasa2 ?? v.brasa, v.fB ?? v.fasoB, v.briz]].filter(([b, f]) => b && f?.visible); this.punta = v.fS ? .62 : .84;
    this.mal = (v.malo ? v.sim.mal : []).filter((e) => !e.muerto); for (const e of this.mal) e.atk = null;
    for (const [k, p] of Object.entries(this.ac)) { const n = G.nace?.[k], q = p.position; this.est[k] = n ? { x: n.x, y: n.y, s: n.s ?? .8, r: n.r ?? 0, o: { ...n } } : { x: q.x, y: q.y, s: Math.abs(p.scale.x), r: p.rotation.z, o: { x: q.x, y: q.y, s: Math.abs(p.scale.x), flip: p.scale.x < 0 } }; }
    this.pide(G.act); G.alIniciar?.(this);
  }
  pide(a) { for (const [k, o] of Object.entries(a ?? {})) if (this.est[k]) Object.assign(this.est[k].o, o); }
  /** segundos desde el momento u de la escena, ya corrido al pulso */
  desde(u) { return this.seg - Math.round(u * this.K) * this.p; }
  sac(v) { this.trauma = Math.min(1, this.trauma + v); }
  fx(n) { this.audio?.fx(n); }
  nubeEn(x, y, q, n = 8, k = 1) { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4; this.saca('polvo', x + C(a) * q * 2.2 * k, y + Math.abs(S(a)) * q * 1.4 * k, (1 - q) * k); } }
  brillos(x, y, q, n = 8, k = 1) { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4; this.saca('estrella', x + C(a) * q * 2.6 * k, y + S(a) * q * 2 * k, 1.3 * (1 - q) * k, q * 6); } }
  /** false cuando termino */
  dibujar(t, dt) {
    const { vista: v, guion: G, stage } = this, s = this.seg = Math.max(0, t - this.t0), k = s / this.p, u = clamp(k / this.K); if (k >= this.K) { stage.fade(1); return false; } this.u = u; v.sim.t = t;
    v.limpiar(); v.R.visible = true; for (const o of this.oc) o.visible = false; this.ptr = {}; const b = v.sim.g.k(t), l = Math.pow(1 - (b - Math.floor(b)), 3); stage.light(this.luz); if (G.antes) { v.antes(t, dt); stage.light(this.luz); } for (const o of this.quedan) o.visible = true;
    if (G.rueda) { const [v0, v1, h = .5] = G.rueda; this.vel = lerp(v0, v1, ease(u / h)); this.av += this.vel * dt; } if (v.rodar) v.rodar(this.av);
    while (this.i < (G.pasos?.length ?? 0) && k >= Math.round(G.pasos[this.i][0] * this.K) - 1e-3) { const q = G.pasos[this.i++][1]; this.pide(q.act); for (const f of [].concat(q.fx ?? [])) this.fx(f); if (q.sac) this.sac(q.sac); if (q.sirena != null) this.sirena = q.sirena; if (q.luz) this.luz = { ...this.luz, ...q.luz }; }
    if (this.sirena) stage.siren(this.sirena, t, 7, 0); G.al?.(this, { t, u, k, l, dt, s, v });
    for (const e of this.mal) { const d = e.x < 0 ? -1 : 1; if (Math.abs(e.x) > 11) continue; e.x += d * 8 * dt; e.anda = 1; e.mira = d; v.malo(e, t); }
    for (const [n, q] of Object.entries(this.est)) { const p = this.ac[n], o = q.o, m = (o.vel ?? 4.5) * dt, dx = (o.x ?? q.x) - q.x, an = (Math.abs(dx) > .06 && !o.vuela) || o.corre; q.x += clamp(dx, -m, m); q.y = o.vuela ? q.y + clamp((o.y ?? q.y) - q.y, -m, m) : lerp(q.y, o.y ?? q.y, 1 - Math.exp(-dt * 6)); q.s = lerp(q.s, o.s ?? q.s, 1 - Math.exp(-dt * 5)); q.r = lerp(q.r, o.r ?? 0, 1 - Math.exp(-dt * 9)); if (o.oculto || Math.abs(q.x) > 13) { p.visible = false; continue; }
      p.visible = true; if (o.cap != null) capa(p, o.cap); const w = paso(t, an ? 1 : 0, n.length * 1.7), { x, y, s: _, r, vel, vuela, corre, cap, oculto, ...pose } = o, flip = Math.abs(dx) > .06 && !o.vuela && o.gira !== 0 ? dx < 0 : o.flip; delete pose.gira;
      p.act(t, mudo, { silent: 1, ...pose, flip, x: q.x, y: q.y + (an ? w.dy : l * .05), s: q.s, r: q.r, aL: pose.aL ?? (an ? w.aL : -.2), aR: pose.aR ?? (an ? w.aR : .2), lL: an ? w.lL : pose.lL, lR: an ? w.lR : pose.lR }); if (p.beak && pose.mouth == 'A') p.abrePico(1); }
    for (const [b, f, p] of this.fuma) { b.visible = p.visible && !this.sinHumo; if (b.visible) { enPunta(b, f, this.punta); b.userData.go(t); } } G.encima?.(this, { t, u, k, l, dt, s, v });
    this.trauma = Math.max(0, this.trauma - dt * 1.8); const f = 1 - Math.exp(-dt * 2.5), q = this.trauma ** 2 * this.opc.sacudida; this.xc = lerp(this.xc, G.cx ?? 0, f); this.yc = lerp(this.yc, G.cy ?? -.35, f); this.zc = lerp(this.zc, G.z ?? 1.04, f); stage.cam(this.xc + q * .3 * S(t * 53), this.yc + q * .22 * S(t * 71), this.zc * (1 + l * .004), q * .018 * S(t * 37));
    stage.fade(clamp((k - this.K + 1) / .85)); return true;
  }
}
