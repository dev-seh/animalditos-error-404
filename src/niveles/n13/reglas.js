// 13 El que adivina: vasos. Muestra, mezcla al pulso, elegis con izquierda/derecha y A. Si el zorro guiña y se la guarda, B: "¡TRAMPA!"
import { Juego, azar } from '../../nucleo/juego.js'; import { juzgar, VENTANA } from '../../nucleo/ritmo.js';
export const SEC = [{ c: 0, nombre: 'PASE, PASE', paso: 2 }, { c: 13, nombre: 'MÁS RÁPIDO', paso: 1 }, { c: 29, nombre: 'TODO ES UNA APUESTA', paso: 1, trampa: 1 }, { c: 45, nombre: 'CUATRO VASOS', paso: 1, trampa: 1, n: 4 }, { c: 57, nombre: 'TODO O NADA', paso: .5, trampa: 1, n: 4 }];
export class Vasos extends Juego {
  /** ronda de 4 compases: c0 muestra, c1-c2 mezcla, c3 elegir */
  armar() { this.r = null; this.el = 1; this.usaHumo = false; this.gan = this.gan ?? 0; this.ron = this.ron ?? 0; }
  nueva(c0) { const f = this.sec.findLastIndex((s) => c0 >= s.c), S = this.sec[f], n = S.n ?? 3, sem = c0 * 7.3; const r = { c0, n, k0: c0 * 4, bola: Math.floor(azar(sem) * n), mov: [], trampa: null, fase: 'muestra' }; for (let k = r.k0 + 4, i = 0; k < r.k0 + 12 - (S.paso < 1 ? 0 : .5); k += S.paso, i++) { let a = Math.floor(azar(sem + i * 1.9 + 1) * n), b = Math.floor(azar(sem + i * 2.7 + 2) * (n - 1)); if (b >= a) b++; r.mov.push({ k, a, b, d: S.paso }); } if (S.trampa && azar(sem + 77) < .45) r.trampa = { k: r.k0 + 6 + Math.floor(azar(sem + 5) * 5) }; r.orden = Array.from({ length: n }, (_, i) => i); r.hecho = 0; r.elegido = null; return r; }
  mover(dt, mov) {
    const k = this.g.k(this.t), c0 = Math.floor((k / 4 - 1) / 4) * 4 + 1; if (c0 >= 1 && c0 + 4 <= 65.5 && this.r?.c0 != c0 && k < c0 * 4 + 3) { this.r = this.nueva(c0); this.el = 1; this.ron++; this.emitir('ronda'); } const r = this.r; if (!r) return; const q = k - r.k0; r.fase = q < 4 ? 'muestra' : q < 12 ? 'mezcla' : 'elegir';
    while (r.hecho < r.mov.length && k >= r.mov[r.hecho].k) { const m = r.mov[r.hecho++]; m.v0 = r.orden[m.a]; m.v1 = r.orden[m.b]; [r.orden[m.a], r.orden[m.b]] = [r.orden[m.b], r.orden[m.a]]; this.emitir('mezcla', { n: m.a }); }
    if (r.trampa && !r.trampa.avisada && k >= r.trampa.k - 1) { r.trampa.avisada = 1; this.emitir('guiño'); this.emitir('aviso', { t0: this.g.t(r.trampa.k), uno: 1 }); } if (r.trampa && !r.trampa.res && this.t > this.g.t(r.trampa.k) + VENTANA.bien * this.holgura) { r.trampa.res = 'mal'; }
    const x = Math.abs(mov.x) > .5 ? Math.sign(mov.x) : 0; if (x && x != this.xa && !r.elegido) { this.el = Math.min(r.n - 1, Math.max(0, this.el + x)); this.emitir('toque'); } this.xa = x;
    if (r.fase == 'elegir' && r.elegido == null && q >= 15.4) this.elegir(null);
  }
  /** posicion actual de la bolita (null si el zorro se la guardo) */
  get dondeBola() { const r = this.r; return r.trampa?.res == 'mal' ? null : r.orden.indexOf(r.bola); }
  elegir(q) { const r = this.r; r.elegido = this.el; r.tE = this.t; const bien = this.dondeBola == null ? false : this.dondeBola == this.el; if (bien && q !== null) { r.res = 'bien'; this.gan++; this.acierto(q || 'bien', 5); this.vida = Math.min(100, this.vida + 12); this.emitir('gana', { q: q || 'bien' }); } else { r.res = 'mal'; this.emitir('pierde', { vacio: this.dondeBola == null }); this.danar(this.dondeBola == null ? 14 : 26, {}); } }
  pulsar(b, t = this.t) { const r = this.r; if (this.fin || !r) return; if (b == 'B') { const T = r.trampa; if (T && !T.res && Math.abs(t - this.g.t(T.k)) <= .2 * this.holgura) { T.res = 'bien'; this.acierto(juzgar(t - this.g.t(T.k), this.holgura) ?? 'bien', 6); this.emitir('trampa', { q: 'perfecto' }); } else { this.racha = 0; this.emitir('aire', { b }); } return; } if (r.fase == 'elegir' && r.elegido == null) this.elegir(this.juicio(t) ?? 'bien'); }
}
export const crear = (g, o) => new Vasos(g, SEC, o);
export const ayuda = (s, n) => { const f = s.r?.fase; if (s.fase == 2 && s.t < s.tc(33)) return `Si el zorro guiña, ${n.B} cuando se cierra el aro: ¡trampa!`; return f == 'muestra' && s.ron < 3 ? 'Mirá dónde queda la tuca' : f == 'elegir' && s.r.elegido == null ? `Izquierda o derecha, y ${n.A}` : ''; };
