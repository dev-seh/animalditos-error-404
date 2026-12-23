// Base de todos los niveles: reloj musical, vida, humo, puntos, secciones (checkpoints) y cola de eventos. Sin graficos ni audio.
import { Grilla, juzgar, VENTANA } from './ritmo.js'; import { deADos, juntar } from './dos.js';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const azar = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** secciones: [{c, nombre, ...datos del nivel}]; g: {bpm, t0, dur} */
export class Juego {
  constructor(g, secciones, { dif = 1, quien = 0, coop = false } = {}) { this.quien = coop ? 0 : quien; this.coop = coop; this.quienes = [0, 1]; this.turno = 0; this.g = new Grilla(g.bpm, g.t0); this.dur = g.dur; this.sec = secciones; this.dif = dif; this.puntos = 0; this.mejorRacha = 0; this.cuenta = { perfecto: 0, bien: 0, mal: 0 }; this.caidas = 0; this.usaHumo = true; this.iniciar?.(); this.desde(0); }
  tc(c) { return this.g.t(c * 4); }
  desde(i) { this.fase = i; this.t = this.ini = i ? this.tc(this.sec[i].c) - this.g.p * 4 : 0; this.fin = null; this.ev = []; this.racha = 0; this.ult = {}; this.desvio = this.perdida = null; this.inv = -9; this.vida = 100; this.humo = i ? this.guardado?.humo ?? 0 : 0; if (i && this.guardado) this.puntos = this.guardado.puntos; this.act = []; this.super = this.cambioT = -9; if (this.coop) { this.turno = 0; this.quien = this.quienes[0]; this.js = null; this.guardaJ = [0, 1].map(() => ({ ult: {}, inv: -9 })); } this.cola = (this.partitura?.() ?? []).sort((a, b) => a.k - b.k).filter((a) => a.k >= this.g.k(this.t) + 1.9 && this.g.t(a.k) < this.dur - this.g.p * .9); this.sig = 0; this.armar?.(i); }
  get s() { return this.sec[this.fase]; }
  get holgura() { return this.dif < 1 ? 1.4 : 1; }
  get enSuper() { return this.t < this.super; }
  /** quien va adelante: 0 Seh, 1 Briz. Los niveles donde se puede cambiar lo dicen con cambiable */
  get cambiable() { return false; }
  cambiar() { if (!this.cambiable || this.fin || this.enSuper || this.t < this.cambioT + this.g.p * .5) return false; this.cambioT = this.t; if (this.coop) { this.quienes.reverse(); this.quien = this.quienes[this.turno]; } else { this.quien ^= 1; this.alRelevo?.(); } this.emitir('cambio', { quien: this.quien }); return true; }
  emitir(tipo, d = {}) { this.ev.push({ tipo, t: this.t, pj: this.turno, ...d }); }
  /** pulso entero = perfecto o bien; medio pulso solo si es exacto. desvio: cuanto antes o despues fue, para mostrarlo */
  juicio(t) { const err = this.g.error(t), q = juzgar(err, this.holgura, VENTANA.libre), medio = !q && Math.abs(this.g.error(t, 2)) <= VENTANA.perfecto * .8 * this.holgura; this.desvio = medio ? null : { err, q, t: this.t, pj: this.turno }; return medio ? 'bien' : q; }
  acierto(q, extra = 1) { this.cuenta[q]++; this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha); this.puntos += Math.round((q == 'perfecto' ? 300 : 100) * extra * (1 + Math.min(this.racha, 40) / 20)); this.humo = Math.min(100, this.humo + (q == 'perfecto' ? 4 : 1.5)); this.vida = Math.min(100, this.vida + (q == 'perfecto' ? .8 : .3)); }
  danar(n, d = {}) { if (this.t < this.inv || this.enSuper || this.fin) return false; this.inv = this.t + .8; this.cuenta.mal++; this.racha = 0; this.vida -= n * this.dif * (this.coop && this.cuerpos ? .65 : 1); this.emitir('dano', d); if (this.vida <= 0) { this.vida = 0; this.fin = 'apagado'; this.caidas++; this.emitir('apagado'); } return true; }
  avanzar(t, mov = { x: 0, y: 0 }) { while (this.t < t - 1e-9 && !this.fin) this.paso(Math.min(t, this.t + 1 / 90), mov); }
  paso(t, mov) {
    const dt = t - this.t; this.t = t; this.mov = mov; const f = this.sec.findLastIndex((q) => t >= this.tc(q.c)); if (f > this.fase) { this.fase = f; this.guardado = { puntos: this.puntos, humo: this.humo }; this.vida = Math.min(100, this.vida + 30); this.emitir('fase', { fase: f }); this.alCambiar?.(f); }
    while (this.sig < this.cola.length && this.g.t(this.cola[this.sig].k - (this.cola[this.sig].antes ?? 2)) <= t) { const a = this.cola[this.sig++]; a.t = this.g.t(a.k); a.nace = t; a.muere ??= a.t + this.g.p; this.act.push(a); this.nacer?.(a); this.emitir('nace', { a }); }
    this.mover?.(dt, this.coop && !this.cuerpos ? juntar(mov, mov.dos) : mov); for (const a of this.act) this.correr?.(a, dt); this.act = this.act.filter((a) => t < a.muere && !a.fuera);
    if (t >= this.dur - .1 && !this.fin) { this.fin = 'ganaste'; this.emitir('ganaste'); }
  }
  /** A y B casi juntos con el humo lleno */
  esSuper(b, t) { const j = t - (this.ult[b == 'A' ? 'B' : 'A'] ?? -9) < .09; this.ult[b] = t; if (j && this.usaHumo && this.humo >= 100) { this.humo = 0; this.super = this.t + this.g.p * 4; this.superDe = this.turno; this.emitir('super'); return true; } return false; }
  soltar() {}
  rango() { const n = this.cuenta.perfecto + this.cuenta.bien + this.cuenta.mal, p = n ? (this.cuenta.perfecto + this.cuenta.bien * .7) / n : 1; return this.caidas == 0 && p > .85 ? 'S' : p > .72 ? 'A' : p > .55 ? 'B' : 'C'; }
}
deADos(Juego);
/** repite patrones de texto por compas: lista [cDesde, cHasta, 'x---|--x-|...'] -> [{k, x}]. 8 caracteres = corcheas */
export const patron = (lista) => lista.flatMap(([a, b, s]) => { const P = s.split('|'), r = []; for (let c = a; c < b; c++) { const q = P[(c - a) % P.length]; [...q].forEach((x, i) => x != '-' && r.push({ k: c * 4 + i * 4 / q.length, x })); } return r; });
